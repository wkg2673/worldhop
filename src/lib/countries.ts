import { feature } from 'topojson-client';
import type { FeatureCollection, Geometry } from 'geojson';
import type { GeometryCollection, Topology } from 'topojson-specification';
// 110m geometry is plenty for the stylised world map, and it is ~7x smaller
// than the 50m version — which keeps both the JS bundle and the number of SVG
// paths on the menu low. Precise point-in-country lookups live in
// `countryLookup.ts`, which is loaded lazily only for streak games.
import worldData from 'world-atlas/countries-110m.json';
import { COUNTRY_INDEX } from '../data/countryIndex';

const topology = worldData as unknown as Topology<{ countries: GeometryCollection }>;
const collection = feature(
  topology,
  topology.objects.countries,
) as unknown as FeatureCollection<Geometry>;

export const COUNTRY_FEATURES = collection.features.filter(
  (feat) => feat.geometry && typeof feat.id !== 'undefined',
);

interface CountryEntry {
  code: string;
  name: string;
}

const byCode = new Map<string, CountryEntry>();
for (const [, code, name] of COUNTRY_INDEX) {
  byCode.set(code, { code, name });
}

export function countryNameForCode(code: string | undefined | null): string | null {
  if (!code) return null;
  return byCode.get(code.toUpperCase())?.name ?? null;
}

export function countryCodeForName(name: string): string | null {
  const needle = name.trim().toLowerCase();
  for (const [code, entry] of byCode) {
    if (entry.name.toLowerCase() === needle || code.toLowerCase() === needle) {
      return code;
    }
  }
  return null;
}
