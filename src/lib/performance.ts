/**
 * Performance mode.
 *
 * Phones and other low-power devices choke on the layered blur effects used by
 * the "full" visual theme (animated 70px blurs, backdrop-filter glass panels,
 * fixed backgrounds). We detect those devices once at boot, tag `<html>` with
 * `perf-lite`, and let CSS/JS swap in a flat, static equivalent that looks the
 * same but costs almost nothing to paint.
 *
 * Override for testing: `?perf=lite` or `?perf=full`.
 */

let cached: boolean | null = null;

function detectLiteMode(): boolean {
  if (typeof window === 'undefined') return false;

  const params = new URLSearchParams(window.location.search);
  const forced = params.get('perf');
  if (forced === 'lite') return true;
  if (forced === 'full') return false;

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    hardwareConcurrency?: number;
    connection?: { saveData?: boolean };
  };

  if (nav.connection?.saveData) return true;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4) return true;
  if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4) {
    return true;
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;

  const navWithUa = navigator as Navigator & { userAgentData?: { mobile?: boolean } };
  if (navWithUa.userAgentData?.mobile) return true;

  // Fallbacks for browsers without userAgentData (notably Safari).
  if (/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent)) return true;
  if (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) return true;

  // Phones and small tablets. Blur-heavy UIs are consistently slow on these
  // even when the chipset has plenty of cores.
  const narrow = window.matchMedia('(max-width: 1024px)').matches;
  if (narrow) {
    if (window.matchMedia('(pointer: coarse)').matches) return true;
    if (window.matchMedia('(any-pointer: coarse)').matches) return true;
    if (navigator.maxTouchPoints > 0) return true;
  }

  return false;
}

export function isLiteMode(): boolean {
  if (cached === null) cached = detectLiteMode();
  return cached;
}

export function applyPerformanceMode(): void {
  if (typeof document === 'undefined') return;
  const lite = isLiteMode();
  const root = document.documentElement;
  root.classList.toggle('perf-lite', lite);
  root.dataset.perf = lite ? 'lite' : 'full';
}
