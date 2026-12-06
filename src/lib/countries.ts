import { feature } from 'topojson-client';
import type { Feature, FeatureCollection, Geometry, MultiPolygon, Polygon } from 'geojson';
import type { GeometryCollection, Topology } from 'topojson-specification';
import worldData from 'world-atlas/countries-50m.json';
import countries from 'world-countries';

const topology = worldData as unknown as Topology<{ countries: GeometryCollection }>;
const collection = feature(
  topology,
  topology.objects.countries,
) as unknown as FeatureCollection<Geometry>;

export const COUNTRY_FEATURES = collection.features.filter(
  (feat) => feat.geometry && typeof feat.id !== 'undefined',
);

const byNumeric = new Map<string, (typeof countries)[number]>();
const byCode = new Map<string, (typeof countries)[number]>();
for (const country of countries) {
  byNumeric.set(country.ccn3.padStart(3, '0'), country);
  byCode.set(country.cca2.toUpperCase(), country);
}

const featureCountries = new Map<Feature<Geometry>['id'], { code: string; name: string }>();
for (const feat of COUNTRY_FEATURES) {
  const numeric = String(feat.id).padStart(3, '0');
  const country = byNumeric.get(numeric);
  if (country) {
    featureCountries.set(feat.id, { code: country.cca2, name: country.name.common });
  }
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

/** Point-in-polygon country lookup using bundled Natural Earth boundaries. */
export function countryAt(lat: number, lng: number): ResolvedCountry | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  for (const feat of COUNTRY_FEATURES) {
    if (!geometryContains(feat.geometry, lng, lat)) continue;
    const mapped = featureCountries.get(feat.id);
    if (mapped) return mapped;
  }
  return null;
}

export function countryNameForCode(code: string | undefined | null): string | null {
  if (!code) return null;
  return byCode.get(code.toUpperCase())?.name.common ?? null;
}

export function countryCodeForName(name: string): string | null {
  const needle = name.trim().toLowerCase();
  const match = countries.find(
    (country) =>
      country.name.common.toLowerCase() === needle ||
      country.name.official.toLowerCase() === needle ||
      country.cca2.toLowerCase() === needle ||
      country.cca3.toLowerCase() === needle,
  );
  return match?.cca2 ?? null;
}
