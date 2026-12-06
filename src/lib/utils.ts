import { twMerge } from 'tailwind-merge';

export function cn(...values: Array<string | false | null | undefined>): string {
  return twMerge(values.filter(Boolean).join(' '));
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function formatInt(value: number): string {
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}

export function formatScore(value: number): string {
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}

export function formatDistance(km: number | null, units: 'km' | 'mi'): string {
  if (km === null || Number.isNaN(km)) return 'No guess';
  const value = units === 'mi' ? km * 0.621371 : km;
  if (value < 0.01) return '0 m';
  if (value < 1) {
    return units === 'mi'
      ? `${Math.round(value * 5280)} ft`
      : `${Math.round(value * 1000)} m`;
  }
  if (value < 10) return `${value.toFixed(1)} ${units}`;
  return `${formatInt(value)} ${units}`;
}

export function formatDistanceValue(km: number, units: 'km' | 'mi'): number {
  return units === 'mi' ? km * 0.621371 : km;
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatDateShort(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return '';
  const diff = Date.now() - then;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(iso);
}

export function scoreTone(score: number): {
  label: string;
  text: string;
  bg: string;
  border: string;
  bar: string;
} {
  if (score >= 5000)
    return {
      label: 'Perfect drop',
      text: 'text-mint-300',
      bg: 'bg-mint-400/10',
      border: 'border-mint-400/30',
      bar: 'from-teal-300 to-emerald-400',
    };
  if (score >= 4500)
    return {
      label: 'Incredible',
      text: 'text-mint-300',
      bg: 'bg-mint-400/10',
      border: 'border-mint-400/25',
      bar: 'from-teal-300 to-emerald-400',
    };
  if (score >= 4000)
    return {
      label: 'Excellent',
      text: 'text-violet-300',
      bg: 'bg-violet-400/10',
      border: 'border-violet-400/25',
      bar: 'from-violet-300 to-fuchsia-400',
    };
  if (score >= 3000)
    return {
      label: 'Great guess',
      text: 'text-violet-300',
      bg: 'bg-violet-400/10',
      border: 'border-violet-400/20',
      bar: 'from-violet-400 to-indigo-400',
    };
  if (score >= 2000)
    return {
      label: 'Good guess',
      text: 'text-sky-300',
      bg: 'bg-sky-400/10',
      border: 'border-sky-400/20',
      bar: 'from-sky-300 to-cyan-400',
    };
  if (score >= 1000)
    return {
      label: 'Getting warmer',
      text: 'text-amber-300',
      bg: 'bg-amber-400/10',
      border: 'border-amber-400/20',
      bar: 'from-amber-300 to-orange-400',
    };
  if (score > 0)
    return {
      label: 'Keep exploring',
      text: 'text-orange-300',
      bg: 'bg-orange-400/10',
      border: 'border-orange-400/20',
      bar: 'from-orange-400 to-rose-400',
    };
  return {
    label: 'The other side of the world',
    text: 'text-rose-300',
    bg: 'bg-rose-400/10',
    border: 'border-rose-400/20',
    bar: 'from-rose-400 to-red-500',
  };
}

export function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return count === 1 ? singular : pluralForm;
}

export function shortId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
