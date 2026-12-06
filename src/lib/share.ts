import { MODE_LABEL } from '../data/modes';
import type { GameSession } from '../types';
import { formatDistance, formatInt, formatScore } from './utils';

export function buildShareText(session: GameSession, units: 'km' | 'mi'): string {
  const header =
    session.mode === 'streak'
      ? `${session.results.length} country${session.results.length === 1 ? '' : 's'} in a row`
      : `${formatScore(session.totalScore)} / ${formatScore(session.maxScore)}`;
  const lines: string[] = [
    `WORLDHOP · ${MODE_LABEL[session.mode]}`,
    header,
    `${formatDistance(session.totalDistanceKm, units)} total distance`,
    '',
  ];

  session.results.forEach((result, index) => {
    const mark =
      session.mode === 'streak' ? (result.countryCorrect ? '✓' : '✗') : '•';
    const detail =
      result.distanceKm === null ? 'no guess' : formatDistance(result.distanceKm, units);
    lines.push(
      `${mark} ${index + 1}. ${result.location.place}, ${result.location.country} — ${formatScore(
        result.score,
      )} pts · ${detail}`,
    );
  });

  lines.push('', 'Play WORLDHOP — guess the world, one hop at a time.');
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  if (origin) lines.push(origin);
  return lines.join('\n');
}

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('Clipboard timed out')), ms);
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        window.clearTimeout(timer);
        reject(error);
      },
    );
  });
}

export async function shareResults(
  session: GameSession,
  units: 'km' | 'mi',
): Promise<ShareOutcome> {
  const text = buildShareText(session, units);
  const title = `WORLDHOP · ${MODE_LABEL[session.mode]}`;

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text });
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to clipboard.
    }
  }

  try {
    if (navigator.clipboard?.writeText) {
      await withTimeout(navigator.clipboard.writeText(text), 2500);
      return 'copied';
    }
  } catch {
    // Permission prompts can hang without a user gesture; fall through.
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied ? 'copied' : 'failed';
  } catch {
    return 'failed';
  }
}

export function formatShareScore(session: GameSession): string {
  return session.mode === 'streak'
    ? `${formatInt(session.results.length)} streak`
    : `${formatScore(session.totalScore)} pts`;
}
