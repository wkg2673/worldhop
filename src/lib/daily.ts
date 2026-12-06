import { hashString } from './seeded';

/** Daily challenges use UTC so every player sees the same drop. */
export function utcDateKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function parseDateKey(key: string): Date {
  return new Date(`${key}T00:00:00.000Z`);
}

export function addDaysToKey(key: string, days: number): string {
  const date = parseDateKey(key);
  date.setUTCDate(date.getUTCDate() + days);
  return utcDateKey(date);
}

export function dailyDateLabel(key: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(parseDateKey(key));
  } catch {
    return key;
  }
}

export function nextDailyReset(date: Date = new Date()): Date {
  const next = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1, 0, 0, 0, 0),
  );
  return next;
}

export function msUntilNextDaily(date: Date = new Date()): number {
  return Math.max(0, nextDailyReset(date).getTime() - date.getTime());
}

export function formatCountdown(ms: number): string {
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${Math.max(1, minutes)}m`;
}

export function dailySeed(key: string): string {
  return `worldhop-daily-${key}-${hashString(key).toString(36)}`;
}

export function isYesterday(previousKey: string, currentKey: string): boolean {
  return addDaysToKey(previousKey, 1) === currentKey;
}
