import { WORLD_LOCATIONS } from '../data/worldLocations';
import { haversineKm } from '../lib/geo';
import type { Location, PanoLink, ResolvedLocation } from '../types';
import { createEquirectangularViewer } from './panorama-viewer';
import { ImageryError, type ImageryProvider } from './types';

/**
 * Panoramax is a free, federated street-level imagery catalogue with no API
 * key. The public federation endpoint exposes a STAC search API and stable
 * item links that also describe the previous/next picture in a sequence.
 */
const API_ROOT = 'https://api.panoramax.xyz/api';
const SEARCH_URL = `${API_ROOT}/search`;
const PICTURE_FILTER = 'field_of_view >= 300';

interface PanoramaxLink {
  rel?: string;
  href: string;
}

interface PanoramaxItem {
  id: string;
  geometry?: { type?: string; coordinates?: [number, number] };
  properties?: {
    license?: string;
    'geovisio:producer'?: string;
    'view:azimuth'?: number;
    exif?: Record<string, string>;
    'pers:interior_orientation'?: { field_of_view?: number };
  };
  assets?: {
    sd?: { href?: string };
    hd?: { href?: string };
    thumb?: { href?: string };
  };
  links?: PanoramaxLink[];
}

interface PanoramaxSearchResponse {
  features?: PanoramaxItem[];
}

const LICENSE_LABELS: Record<string, string> = {
  'etalab-2.0': 'Licence Ouverte 2.0',
  'CC-BY-SA-4.0': 'CC BY-SA 4.0',
  'CC-BY-SA-2.0': 'CC BY-SA 2.0',
  'CC-BY-4.0': 'CC BY 4.0',
  'CC-BY-2.0': 'CC BY 2.0',
  'CC0-1.0': 'CC0 1.0',
  'ODbL-1.0': 'ODbL 1.0',
  'ODC-By-1.0': 'ODC-By 1.0',
  proprietary: 'Proprietary licence',
  'no-license': 'Unknown licence',
};

function absoluteUrl(href: string): string {
  if (/^https?:\/\//i.test(href)) return href;
  return `https://api.panoramax.xyz${href.startsWith('/') ? '' : '/'}${href}`;
}

function licenseLabel(license: string | undefined): string {
  if (!license) return 'Unknown licence';
  return LICENSE_LABELS[license] ?? license;
}

function attributionOf(item: PanoramaxItem): string {
  const producer = item.properties?.['geovisio:producer'];
  const artist = item.properties?.exif?.['Exif.Image.Artist'];
  const credit =
    artist && producer && artist !== producer
      ? `${artist} / ${producer}`
      : artist || producer || 'Panoramax contributor';
  return `© ${credit} · ${licenseLabel(item.properties?.license)} · Panoramax`;
}

function coordinatesOf(
  item: PanoramaxItem,
  fallback: { lat: number; lng: number },
): { lat: number; lng: number } {
  const coordinates = item.geometry?.coordinates;
  if (coordinates && coordinates.length >= 2) {
    return { lat: coordinates[1], lng: coordinates[0] };
  }
  return { lat: fallback.lat, lng: fallback.lng };
}

function fieldOfView(item: PanoramaxItem): number | null {
  const value = item.properties?.['pers:interior_orientation']?.field_of_view;
  return typeof value === 'number' ? value : null;
}

function imageUrlOf(item: PanoramaxItem): string | null {
  // The SD derivative is a good balance between quality and load time. HD is
  // the original upload and can be several megabytes per panorama.
  return item.assets?.sd?.href ?? item.assets?.hd?.href ?? null;
}

function neighbourLink(
  item: PanoramaxItem,
  rel: 'prev' | 'next',
  fallback: { lat: number; lng: number },
): PanoLink | null {
  const link = (item.links ?? []).find((candidate) => candidate.rel === rel);
  if (!link?.href) return null;
  const href = absoluteUrl(link.href);
  const id = href.split('/').filter(Boolean).pop() ?? href;
  return { id, href, lat: fallback.lat, lng: fallback.lng };
}

function itemToResolved(
  item: PanoramaxItem,
  fallback: Location,
): ResolvedLocation {
  const imageUrl = imageUrlOf(item);
  if (!imageUrl) {
    throw new ImageryError('This Panoramax picture has no usable image file.', 'no_imagery');
  }
  const fov = fieldOfView(item);
  if (fov !== null && fov < 300) {
    throw new ImageryError(
      'The neighbouring Panoramax picture is not a 360° panorama.',
      'no_imagery',
    );
  }

  const coords = coordinatesOf(item, fallback);
  return {
    location: { ...fallback, lat: coords.lat, lng: coords.lng },
    providerId: 'panoramax',
    ref: {
      panoId: item.id,
      imageUrl,
      prev: neighbourLink(item, 'prev', coords),
      next: neighbourLink(item, 'next', coords),
    },
    attribution: attributionOf(item),
    sourceUrl: `https://panoramax.xyz/?focus=pic&pic=${encodeURIComponent(item.id)}`,
  };
}

async function searchFeatures(
  location: Location,
  delta: number,
  signal?: AbortSignal,
): Promise<PanoramaxItem[]> {
  const lngDelta = Math.min(
    1,
    delta / Math.max(0.2, Math.cos((location.lat * Math.PI) / 180)),
  );
  const url = new URL(SEARCH_URL);
  url.searchParams.set(
    'bbox',
    [
      location.lng - lngDelta,
      location.lat - delta,
      location.lng + lngDelta,
      location.lat + delta,
    ].join(','),
  );
  url.searchParams.set('limit', '25');
  url.searchParams.set('filter', PICTURE_FILTER);

  const response = await fetch(url.toString(), { signal });
  if (!response.ok) {
    throw new ImageryError(
      `Panoramax returned HTTP ${response.status}. Try again in a moment.`,
      'request_failed',
    );
  }
  const json = (await response.json()) as PanoramaxSearchResponse;
  return json.features ?? [];
}

function nearest(features: PanoramaxItem[], location: Location): PanoramaxItem | null {
  let best: PanoramaxItem | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const feature of features) {
    if (!imageUrlOf(feature)) continue;
    const fov = fieldOfView(feature);
    if (fov !== null && fov < 300) continue;
    const coords = coordinatesOf(feature, location);
    const distance = haversineKm(location, coords);
    if (distance < bestDistance) {
      best = feature;
      bestDistance = distance;
    }
  }
  return best;
}

export const panoramaxProvider: ImageryProvider = {
  id: 'panoramax',
  name: 'Panoramax',
  shortName: 'Panoramax',
  tagline: 'Free, open 360° street imagery',
  description:
    'A public, federated catalogue of street-level photos. No key needed, with sequence movement where contributors captured connected pictures.',
  requiresKey: false,
  configured: true,
  setupHint: 'No setup needed. Panoramax is free and keyless.',
  attribution: 'Imagery © Panoramax contributors, under each photo’s licence.',
  getLocations: () => WORLD_LOCATIONS,
  resolve: async (location, signal): Promise<ResolvedLocation> => {
    let lastError: unknown = null;

    for (const delta of [0.05, 0.12]) {
      try {
        const features = await searchFeatures(location, delta, signal);
        const best = nearest(features, location);
        if (best) return itemToResolved(best, location);
      } catch (error) {
        lastError = error;
        if (signal?.aborted) throw error;
      }
    }

    if (signal?.aborted) throw new ImageryError('Request cancelled.', 'aborted');
    if (lastError instanceof ImageryError && lastError.code === 'request_failed') {
      throw lastError;
    }
    throw new ImageryError(
      `No Panoramax 360° imagery is available near ${location.place}.`,
      'no_imagery',
    );
  },
  createViewer: async ({ container, resolved, constraints, onReady, onError }) => {
    if (!resolved.ref.imageUrl) {
      throw new ImageryError('The Panoramax image URL is missing.');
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

    const response = await fetch(link.href, { signal });
    if (!response.ok) {
      throw new ImageryError(
        `Panoramax could not load the neighbouring picture (HTTP ${response.status}).`,
        'request_failed',
      );
    }
    const item = (await response.json()) as PanoramaxItem;
    return itemToResolved(item, resolved.location);
  },
};
