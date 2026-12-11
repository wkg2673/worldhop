import { feature } from 'topojson-client';
import type { FeatureCollection, Geometry, MultiPolygon, Polygon } from 'geojson';
import type { GeometryCollection, Topology } from 'topojson-specification';
import worldData from 'world-atlas/countries-50m.json';
import { COUNTRY_INDEX } from '../data/countryIndex';

/**
 * Precise point-in-country lookup for streak guesses.
 *
 * This module is deliberately separate from `countries.ts` so the 50m Natural
 * Earth geometry (~740 KB of JSON) is only fetched when a streak game starts,
 * never while the menu or other modes load.
 */

const topology = worldData as unknown as Topology<{ countries: GeometryCollection }>;
const collection = feature(
  topology,
  topology.objects.countries,
) as unknown as FeatureCollection<Geometry>;

const FEATURES = collection.features.filter(
  (feat) => feat.geometry && typeof feat.id !== 'undefined',
);

const NAMES_BY_NUMERIC = new Map<string, string>();
const CODES_BY_NUMERIC = new Map<string, string>();
for (const [numeric, code, name] of COUNTRY_INDEX) {
  NAMES_BY_NUMERIC.set(numeric, name);
  CODES_BY_NUMERIC.set(numeric, code);
}

function ringContains(ring: number[][], lng: number, lat: number): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    const intersects =
      yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi || Number.EPSILON) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

function polygonContains(polygon: Polygon, lng: number, lat: number): boolean {
  if (!polygon.coordinates.length) return false;
  if (!ringContains(polygon.coordinates[0], lng, lat)) return false;
  for (let i = 1; i < polygon.coordinates.length; i += 1) {
    if (ringContains(polygon.coordinates[i], lng, lat)) return false;
  }
  return true;
}

function geometryContains(geometry: Geometry, lng: number, lat: number): boolean {
  if (geometry.type === 'Polygon') return polygonContains(geometry, lng, lat);
  if (geometry.type === 'MultiPolygon') {
    return (geometry as MultiPolygon).coordinates.some((poly) =>
      polygonContains({ type: 'Polygon', coordinates: poly }, lng, lat),
    );
  }
  return false;
}

export interface ResolvedCountry {
  code: string;
  name: string;
}

/** Point-in-polygon country lookup using 50m Natural Earth boundaries. */
export function countryAt(lat: number, lng: number): ResolvedCountry | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  for (const feat of FEATURES) {
    if (!geometryContains(feat.geometry, lng, lat)) continue;
    const numeric = String(feat.id).padStart(3, '0');
    const code = CODES_BY_NUMERIC.get(numeric);
    const name = NAMES_BY_NUMERIC.get(numeric);
    if (code && name) return { code, name };
  }
  return null;
}
