import { WORLD_LOCATIONS } from '../data/worldLocations';
import { haversineKm } from '../lib/geo';
import type { Location, PanoLink, ResolvedLocation } from '../types';
import { createEquirectangularViewer } from './panorama-viewer';
import { ImageryError, type ImageryProvider } from './types';

/**
 * KartaView (formerly OpenStreetCam) is a free, crowd-sourced street-level
 * imagery platform. Its public API needs no key; the nearby-photo endpoint is
 * limited to a 500 m radius, so missing coverage is expected in many places.
 */
const API_ROOT = 'https://api.kartaview.org/2.0/photo/';
const SEARCH_RADIUS = 500;

interface KartaviewPhoto {
  id: string | number;
  lat?: string | number;
  lng?: string | number;
  heading?: string | number;
  projection?: string;
  fieldOfView?: string | number;
  imageLthUrl?: string;
  imageProcUrl?: string;
  sequenceId?: string | number;
  sequenceIndex?: string | number;
  shotDate?: string;
  dateAdded?: string;
}

interface KartaviewResponse {
  status?: { httpCode?: number; apiMessage?: string };
  result?: { data?: KartaviewPhoto[]; hasMoreData?: boolean };
  code?: number;
  message?: string;
  reason?: string;
}

const sequenceCache = new Map<number, Promise<KartaviewPhoto[]>>();

function numeric(value: string | number | undefined): number | null {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function is360(photo: KartaviewPhoto): boolean {
  if (photo.projection === 'SPHERE') return true;
  const fov = numeric(photo.fieldOfView);
  return fov !== null && fov >= 300;
}

function imageUrlOf(photo: KartaviewPhoto): string | null {
  // The processed file is a full equirectangular image; the large thumbnail is
  // a lower-resolution fallback.
  return photo.imageProcUrl || photo.imageLthUrl || null;
}

function attributionOf(photo: KartaviewPhoto): string {
  const captured = photo.shotDate?.slice(0, 10);
  const suffix = captured ? ` · ${captured}` : '';
  return `© Grab and KartaView Contributors · CC BY-SA 4.0${suffix}`;
}

async function request(url: URL, signal?: AbortSignal): Promise<KartaviewPhoto[]> {
  const response = await fetch(url.toString(), { signal });
  if (!response.ok) {
    throw new ImageryError(
      `KartaView returned HTTP ${response.status}. Try again in a moment.`,
      'request_failed',
    );
  }
  const json = (await response.json()) as KartaviewResponse;
  if (!json.result) {
    throw new ImageryError(
      json.reason || json.message || 'KartaView returned an unexpected response.',
      'request_failed',
    );
  }
  return json.result.data ?? [];
}

async function searchNearby(location: Location, signal?: AbortSignal): Promise<KartaviewPhoto[]> {
  const url = new URL(API_ROOT);
  url.searchParams.set('lat', String(location.lat));
  url.searchParams.set('lng', String(location.lng));
  url.searchParams.set('radius', String(SEARCH_RADIUS));
  return request(url, signal);
}

function loadSequence(sequenceId: number, signal?: AbortSignal): Promise<KartaviewPhoto[]> {
  const cached = sequenceCache.get(sequenceId);
  if (cached) return cached;

  const promise = (async () => {
    const url = new URL(API_ROOT);
    url.searchParams.set('sequenceId', String(sequenceId));
    const photos = await request(url, signal);
    return photos
      .filter((photo) => is360(photo) && imageUrlOf(photo))
      .sort(
        (a, b) =>
          (numeric(a.sequenceIndex) ?? 0) - (numeric(b.sequenceIndex) ?? 0),
      );
  })();

  sequenceCache.set(sequenceId, promise);
  promise.catch(() => sequenceCache.delete(sequenceId));
  return promise;
}

function stepLink(photo: KartaviewPhoto): PanoLink | null {
  const lat = numeric(photo.lat);
  const lng = numeric(photo.lng);
  const sequenceId = numeric(photo.sequenceId);
  const sequenceIndex = numeric(photo.sequenceIndex);
  if (lat === null || lng === null || sequenceId === null || sequenceIndex === null) {
    return null;
  }
  return {
    id: String(photo.id),
    href: `kv:${sequenceId}:${sequenceIndex}`,
    lat,
    lng,
    imageUrl: imageUrlOf(photo) ?? undefined,
  };
}

function photoToResolved(
  photo: KartaviewPhoto,
  sequence: KartaviewPhoto[],
  fallback: Location,
): ResolvedLocation {
  const imageUrl = imageUrlOf(photo);
  const lat = numeric(photo.lat);
  const lng = numeric(photo.lng);
  if (!imageUrl || lat === null || lng === null) {
    throw new ImageryError('This KartaView picture has no usable image file.', 'no_imagery');
  }

  const index = sequence.findIndex((candidate) => String(candidate.id) === String(photo.id));
  const prev = index > 0 ? stepLink(sequence[index - 1]) : null;
  const next = index >= 0 && index < sequence.length - 1 ? stepLink(sequence[index + 1]) : null;

  return {
    location: { ...fallback, lat, lng },
    providerId: 'kartaview',
    ref: {
      panoId: String(photo.id),
      imageUrl,
      prev,
      next,
    },
    attribution: attributionOf(photo),
    sourceUrl: `https://kartaview.org/photo/${photo.id}`,
  };
}

export const kartaviewProvider: ImageryProvider = {
  id: 'kartaview',
  name: 'KartaView',
  shortName: 'KartaView',
  tagline: 'Community street imagery, no key',
  description:
    'Free, crowd-sourced street-level photos from KartaView contributors. Coverage is concentrated in some regions and movement works along captured sequences.',
  requiresKey: false,
  configured: true,
  setupHint: 'No setup needed. KartaView is free and keyless.',
  attribution: 'Imagery © Grab and KartaView Contributors, CC BY-SA 4.0.',
  getLocations: () => WORLD_LOCATIONS,
  resolve: async (location, signal): Promise<ResolvedLocation> => {
    const photos = await searchNearby(location, signal);
    const candidates = photos.filter((photo) => {
      if (!is360(photo) || !imageUrlOf(photo)) return false;
      return numeric(photo.lat) !== null && numeric(photo.lng) !== null;
    });

    if (!candidates.length) {
      throw new ImageryError(
        `No KartaView 360° imagery was found within ${SEARCH_RADIUS} m of ${location.place}.`,
        'no_imagery',
      );
    }

    let best = candidates[0];
    let bestDistance = Number.POSITIVE_INFINITY;
    for (const candidate of candidates) {
      const distance = haversineKm(location, {
        lat: numeric(candidate.lat)!,
        lng: numeric(candidate.lng)!,
      });
      if (distance < bestDistance) {
        best = candidate;
        bestDistance = distance;
      }
    }

    const sequenceId = numeric(best.sequenceId);
    let sequence: KartaviewPhoto[] = [best];
    if (sequenceId !== null) {
      try {
        const loaded = await loadSequence(sequenceId, signal);
        if (loaded.length) sequence = loaded;
      } catch (error) {
        if (signal?.aborted) throw error;
        // Navigation is a bonus: still show the picture if its sequence fails.
      }
    }

    return photoToResolved(best, sequence, location);
  },
  createViewer: async ({ container, resolved, constraints, onReady, onError }) => {
    if (!resolved.ref.imageUrl) {
      throw new ImageryError('The KartaView image URL is missing.');
    }
    return createEquirectangularViewer({
      container,
      imageUrl: resolved.ref.imageUrl,
      constraints,
      onReady,
      onError,
    });
  },
  navigate: async (resolved, direction, signal) => {
    const link = direction === 'next' ? resolved.ref.next : resolved.ref.prev;
    if (!link) return null;

    const match = /^kv:(\d+):(\d+)$/.exec(link.href);
    if (!match) return null;
    const sequenceId = Number(match[1]);
    const sequenceIndex = Number(match[2]);

    const sequence = await loadSequence(sequenceId, signal);
    const photo =
      sequence.find((candidate) => numeric(candidate.sequenceIndex) === sequenceIndex) ??
      sequence.find((candidate) => String(candidate.id) === link.id);
    if (!photo) return null;

    return photoToResolved(photo, sequence, resolved.location);
  },
};
