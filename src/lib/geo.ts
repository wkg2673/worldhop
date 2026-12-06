import type { LatLng } from '../types';

const EARTH_RADIUS_KM = 6371.0088;
export const MAX_ROUND_SCORE = 5000;
export const SCORE_DECAY_KM = 1492.7;

const toRad = (degrees: number) => (degrees * Math.PI) / 180;

/** Great-circle distance in kilometres. */
export function haversineKm(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Distance decay used by WORLDHOP. 0 km is perfect, 1,492.7 km ≈ 1,842 pts,
 * 10,000 km is nearly zero — the same shape as classic GeoGuessr scoring.
 */
export function scoreForDistance(distanceKm: number): number {
  if (!Number.isFinite(distanceKm)) return 0;
  const score = MAX_ROUND_SCORE * Math.exp(-distanceKm / SCORE_DECAY_KM);
  return Math.max(0, Math.min(MAX_ROUND_SCORE, Math.round(score)));
}

export function totalDistance(results: Array<{ distanceKm: number | null }>): number {
  return results.reduce((sum, result) => sum + (result.distanceKm ?? 0), 0);
}

export function totalScore(results: Array<{ score: number }>): number {
  return results.reduce((sum, result) => sum + result.score, 0);
}

/** Rough bearing from A to B, used for compass labels. */
export function bearing(a: LatLng, b: LatLng): number {
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const dLng = toRad(b.lng - a.lng);
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return (Math.atan2(y, x) * 180) / Math.PI;
}

export function compassLabel(degrees: number): string {
  const labels = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const normalized = ((degrees % 360) + 360) % 360;
  return labels[Math.round(normalized / 45) % 8];
}
