import { MODE_BY_ID } from '../data/modes';
import type { GameMode, GameSession, GameSetup, ProviderId, RoundResult, Settings } from '../types';
import { dailySeed, utcDateKey } from './daily';
import { totalDistance, totalScore } from './geo';
import { getProvider } from '../providers';
import { seededShuffle, shuffle } from './seeded';
import { shortId } from './utils';

const FIVE_ROUND_MODES: GameMode[] = ['classic', 'no-move', 'nmpz', 'daily'];

export function buildGameSetup(
  mode: GameMode,
  providerId: ProviderId,
  settings: Settings,
): GameSetup {
  const modeDef = MODE_BY_ID[mode];
  const provider = getProvider(providerId);
  const pool = provider.getLocations();
  const dailyDate = mode === 'daily' ? utcDateKey() : undefined;
  const seed = dailyDate ? dailySeed(dailyDate) : null;
  const queue = seed
    ? seededShuffle(pool, `${seed}:${providerId}`)
    : shuffle(pool);

  return {
    mode,
    providerId,
    rounds: modeDef.rounds,
    timePerRound:
      modeDef.timed && settings.timer ? Math.max(30, settings.timerSeconds) : null,
    constraints:
      mode === 'nmpz'
        ? { allowLook: false, allowZoom: false, allowMove: false }
        : mode === 'no-move'
          ? { allowLook: true, allowZoom: true, allowMove: false }
          : { allowLook: true, allowZoom: true, allowMove: true },
    queue,
    seed,
    dailyDate,
  };
}

export function maxScoreForSession(setup: GameSetup, roundCount: number): number {
  if (setup.rounds) return setup.rounds * 5000;
  return roundCount * 5000;
}

export function finalizeSession(
  setup: GameSetup,
  results: RoundResult[],
  startedAt: number,
): GameSession {
  const score = totalScore(results);
  return {
    id: shortId(),
    mode: setup.mode,
    providerId: setup.providerId,
    startedAt: new Date(startedAt).toISOString(),
    finishedAt: new Date().toISOString(),
    results,
    totalScore: score,
    maxScore: maxScoreForSession(setup, results.length),
    totalDistanceKm: totalDistance(results),
    dailyDate: setup.dailyDate,
  };
}

export function isFiveRoundMode(mode: GameMode): boolean {
  return FIVE_ROUND_MODES.includes(mode);
}

export function resultRoundsMessage(results: RoundResult[]): string {
  if (results.length === 1) return '1 round';
  return `${results.length} rounds`;
}
