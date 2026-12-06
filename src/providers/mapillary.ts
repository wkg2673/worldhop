import { WORLD_LOCATIONS } from '../data/worldLocations';
import { haversineKm } from '../lib/geo';
import type { Location, ResolvedLocation } from '../types';
import { createEquirectangularViewer } from './panorama-viewer';
import { ImageryError, type ImageryProvider } from './types';

const TOKEN = (import.meta.env.VITE_MAPILLARY_ACCESS_TOKEN as string | undefined)?.trim() ?? '';
const GRAPH_URL = 'https://graph.mapillary.com/images';

interface MapillaryImage {
  id: string;
  computed_geometry?: { type: string; coordinates: [number, number] };
  thumb_2048_url?: string;
  is_pano?: boolean;
  captured_at?: number;
}

interface MapillaryResponse {
  data?: MapillaryImage[];
  error?: { message?: string; code?: number };
}

export function mapillaryConfigured(): boolean {
  return TOKEN.length > 0;
}

async function searchImages(
  location: Location,
  radiusDegrees: number,
  signal?: AbortSignal,
): Promise<MapillaryImage[]> {
  const latDelta = radiusDegrees;
  const lngDelta = Math.min(1.2, radiusDegrees / Math.max(0.2, Math.cos((location.lat * Math.PI) / 180)));
  const bbox = [
    location.lng - lngDelta,
    location.lat - latDelta,
    location.lng + lngDelta,
    location.lat + latDelta,
  ].join(',');

  const url = new URL(GRAPH_URL);
  url.searchParams.set('access_token', TOKEN);
  url.searchParams.set('bbox', bbox);
  url.searchParams.set('limit', '100');
  url.searchParams.set('fields', 'id,computed_geometry,thumb_2048_url,is_pano,captured_at');

  const response = await fetch(url.toString(), { signal });
  if (!response.ok) {
    throw new ImageryError(
      `Mapillary returned HTTP ${response.status}. Check the access token and its scopes.`,
      'request_failed',
    );
  }
  const json = (await response.json()) as MapillaryResponse;
  if (json.error) {
    throw new ImageryError(
      json.error.message ?? 'Mapillary rejected the request. Check the access token.',
      'request_failed',
    );
  }
  return json.data ?? [];
}

export const mapillaryProvider: ImageryProvider = {
  id: 'mapillary',
  name: 'Mapillary',
  shortName: 'Mapillary',
  tagline: 'Community 360° imagery (token)',
  description:
    'Open, crowd-sourced 360° imagery from Mapillary contributors. Coverage varies by region and this adapter is look-around only.',
  requiresKey: true,
  configured: mapillaryConfigured(),
  envKey: 'VITE_MAPILLARY_ACCESS_TOKEN',
  setupUrl: 'https://www.mapillary.com/dashboard/developers',
  setupHint:
    'Create a client access token at mapillary.com and add it as VITE_MAPILLARY_ACCESS_TOKEN, then rebuild.',
  attribution: 'Imagery © Mapillary contributors, CC BY-SA.',
  getLocations: () => WORLD_LOCATIONS,
  resolve: async (location, signal): Promise<ResolvedLocation> => {
    if (!TOKEN) {
      throw new ImageryError(
        'Mapillary is not configured. Add VITE_MAPILLARY_ACCESS_TOKEN or switch to demo panoramas.',
        'not_configured',
      );
    }

    let images: MapillaryImage[] = [];
    let lastError: unknown = null;
    for (const radius of [0.03, 0.08, 0.2]) {
      try {
        images = await searchImages(location, radius, signal);
        if (images.some((image) => image.is_pano && image.thumb_2048_url)) break;
      } catch (error) {
        lastError = error;
        if (signal?.aborted) throw error;
        if (error instanceof ImageryError && error.code === 'not_configured') throw error;
      }
    }

    if (signal?.aborted) throw new ImageryError('Request cancelled.', 'aborted');

    const candidates = images.filter(
      (image) => image.is_pano && image.thumb_2048_url && image.computed_geometry,
    );
    if (!candidates.length) {
      if (lastError instanceof ImageryError) throw lastError;
      throw new ImageryError(
        'No Mapillary 360° image found near this location. Try another location or provider.',
        'no_imagery',
      );
    }

    let best = candidates[0];
    let bestDistance = Number.POSITIVE_INFINITY;
    for (const candidate of candidates) {
      const [lng, lat] = candidate.computed_geometry!.coordinates;
      const distance = haversineKm(location, { lat, lng });
      if (distance < bestDistance) {
        best = candidate;
        bestDistance = distance;
      }
      if (distance < 0.05) break;
    }

    const [lng, lat] = best.computed_geometry!.coordinates;
    return {
      location: {
        ...location,
        lat,
        lng,
      },
      providerId: 'mapillary',
      ref: { panoId: best.id, imageUrl: best.thumb_2048_url },
      attribution: 'Imagery © Mapillary contributors, CC BY-SA',
      sourceUrl: `https://www.mapillary.com/app/?focus=photo&pKey=${encodeURIComponent(best.id)}`,
    };
  },
  createViewer: async ({ container, resolved, constraints, onReady, onError }) => {
    if (!resolved.ref.imageUrl) {
      throw new ImageryError('The Mapillary image URL is missing.');
    }
    return createEquirectangularViewer({
      container,
      imageUrl: resolved.ref.imageUrl,
      constraints,
      onReady,
      onError,
    });
  },
};
