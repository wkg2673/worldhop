import { ACHIEVEMENTS } from '../data/achievements';
import type {
  AchievementDefinition,
  GameMode,
  GameSession,
  HistoryEntry,
  ProgressData,
  Stats,
} from '../types';
import { addDaysToKey, isYesterday, utcDateKey } from './daily';
import { isFiveRoundMode } from './game';

export const PROGRESS_STORAGE_KEY = 'worldhop.progress.v1';

export const EMPTY_STATS: Stats = {
  gamesPlayed: 0,
  roundsPlayed: 0,
  totalScore: 0,
  totalDistanceKm: 0,
  bestGameScore: 0,
  bestRoundScore: 0,
  perfectRounds: 0,
  bullseyes: 0,
  closeGuesses: 0,
  perfectGames: 0,
  bestStreak: 0,
  dailyStreak: 0,
  modesPlayed: [],
};

export const EMPTY_PROGRESS: ProgressData = {
  stats: EMPTY_STATS,
  history: [],
  achievements: {},
  daily: { streak: 0, lastCompletedDate: null, scores: {} },
  recordedSessions: [],
};

const RANKED_MODES: GameMode[] = ['classic', 'no-move', 'nmpz', 'daily'];

export interface RecordResult {
  progress: ProgressData;
  unlocked: AchievementDefinition[];
  historyEntry: HistoryEntry | null;
}

export function recordSession(progress: ProgressData, session: GameSession): RecordResult {
  if (progress.recordedSessions.includes(session.id)) {
    return { progress, unlocked: [], historyEntry: null };
  }
  if (session.results.length === 0) {
    return { progress, unlocked: [], historyEntry: null };
  }

  const stats: Stats = { ...progress.stats };
  const history = [...progress.history];
  const achievements = { ...progress.achievements };
  const daily = {
    ...progress.daily,
    scores: { ...progress.daily.scores },
  };

  const scores = session.results.map((result) => result.score);
  const bestRound = Math.max(...scores, 0);
  const worstRound = Math.min(...scores, 0);
  const sumScore = session.results.reduce((sum, result) => sum + result.score, 0);
  const sumDistance = session.results.reduce(
    (sum, result) => sum + (result.distanceKm ?? 0),
    0,
  );
  const ranked = RANKED_MODES.includes(session.mode) && session.results.length >= 5;
  const averageScore = session.results.length
    ? sumScore / session.results.length
    : 0;

  stats.gamesPlayed += 1;
  stats.roundsPlayed += session.results.length;
  stats.totalScore += sumScore;
  stats.totalDistanceKm += sumDistance;
  stats.bestRoundScore = Math.max(stats.bestRoundScore, bestRound);
  if (ranked) {
    stats.bestGameScore = Math.max(stats.bestGameScore, sumScore);
    if (averageScore >= 4500) stats.perfectGames += 1;
  }
  if (session.mode === 'streak') {
    stats.bestStreak = Math.max(stats.bestStreak, session.results.length);
  }
  stats.perfectRounds += session.results.filter((result) => result.score === 5000).length;
  stats.bullseyes += session.results.filter(
    (result) => result.distanceKm !== null && result.distanceKm <= 1,
  ).length;
  stats.closeGuesses += session.results.filter(
    (result) => result.distanceKm !== null && result.distanceKm <= 25,
  ).length;
  if (!stats.modesPlayed.includes(session.mode)) {
    stats.modesPlayed = [...stats.modesPlayed, session.mode];
  }

  const today = utcDateKey();
  if (session.mode === 'daily') {
    const key = session.dailyDate ?? today;
    daily.scores[key] = Math.max(daily.scores[key] ?? 0, sumScore);
    if (daily.lastCompletedDate !== key) {
      daily.streak =
        daily.lastCompletedDate && isYesterday(daily.lastCompletedDate, key)
          ? daily.streak + 1
          : 1;
      daily.lastCompletedDate = key;
    }
    stats.dailyStreak = daily.streak;
  }

  const entry: HistoryEntry = {
    id: session.id,
    date: session.finishedAt,
    mode: session.mode,
    providerId: session.providerId,
    score: sumScore,
    maxScore: session.maxScore,
    rounds: session.results.length,
    totalDistanceKm: sumDistance,
    bestRoundScore: bestRound,
    worstRoundScore: worstRound,
  };

  const nextProgress: ProgressData = {
    stats,
    history: [entry, ...history].slice(0, 60),
    achievements,
    daily,
    recordedSessions: [...progress.recordedSessions, session.id].slice(-100),
  };

  const unlocked: AchievementDefinition[] = [];
  const now = new Date().toISOString();
  for (const achievement of ACHIEVEMENTS) {
    if (nextProgress.achievements[achievement.id]) continue;
    if (achievement.metric(nextProgress) >= achievement.target) {
      nextProgress.achievements[achievement.id] = now;
      unlocked.push(achievement);
    }
  }

  return { progress: nextProgress, unlocked, historyEntry: entry };
}

export function bestScoreForMode(progress: ProgressData, mode: GameMode): number {
  const entries = progress.history.filter((entry) => entry.mode === mode);
  if (!entries.length) return 0;
  if (mode === 'streak') {
    return Math.max(...entries.map((entry) => entry.rounds));
  }
  return Math.max(...entries.map((entry) => entry.score));
}

export function lastPlayedForMode(progress: ProgressData, mode: GameMode): string | null {
  return progress.history.find((entry) => entry.mode === mode)?.date ?? null;
}

export function bestStreak(progress: ProgressData): number {
  return progress.stats.bestStreak;
}

export function normalizeProgress(raw: unknown): ProgressData {
  if (!raw || typeof raw !== 'object') return EMPTY_PROGRESS;
  const value = raw as Partial<ProgressData>;
  const stats = { ...EMPTY_STATS, ...(value.stats ?? {}) };
  if (!Array.isArray(stats.modesPlayed)) stats.modesPlayed = [];
  return {
    stats,
    history: Array.isArray(value.history) ? value.history : [],
    achievements:
      value.achievements && typeof value.achievements === 'object'
        ? value.achievements
        : {},
    daily: {
      streak: value.daily?.streak ?? 0,
      lastCompletedDate: value.daily?.lastCompletedDate ?? null,
      scores:
        value.daily?.scores && typeof value.daily.scores === 'object'
          ? value.daily.scores
          : {},
    },
    recordedSessions: Array.isArray(value.recordedSessions)
      ? value.recordedSessions
      : [],
  };
}

/** True if the daily for the given UTC date has been completed. */
export function dailyCompleted(progress: ProgressData, dateKey: string): boolean {
  return Boolean(progress.daily.scores[dateKey] !== undefined);
}

export function yesterdayKey(dateKey: string): string {
  return addDaysToKey(dateKey, -1);
}

export { isFiveRoundMode };
