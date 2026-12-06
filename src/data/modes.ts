import {
  CalendarDays,
  Compass,
  EyeOff,
  Flame,
  Footprints,
  Infinity as InfinityIcon,
  type LucideIcon,
} from 'lucide-react';
import type { GameMode } from '../types';

export interface ModeDefinition {
  id: GameMode;
  title: string;
  tagline: string;
  description: string;
  rounds: number | null;
  timed: boolean;
  icon: LucideIcon;
  accent: string;
  iconBg: string;
  ring: string;
  skills: string[];
}

export const MODES: ModeDefinition[] = [
  {
    id: 'classic',
    title: 'Classic',
    tagline: 'The full experience',
    description: 'Five rounds, a two-minute clock, and the freedom to roam.',
    rounds: 5,
    timed: true,
    icon: Compass,
    accent: 'from-violet-400 to-fuchsia-500',
    iconBg: 'bg-violet-500/15 text-violet-300',
    ring: 'group-hover:border-violet-400/40',
    skills: ['Move', 'Pan', 'Zoom'],
  },
  {
    id: 'no-move',
    title: 'No Move',
    tagline: 'Stand your ground',
    description: 'Read the details around you. Pan and zoom, but never step forward.',
    rounds: 5,
    timed: true,
    icon: Footprints,
    accent: 'from-sky-400 to-cyan-400',
    iconBg: 'bg-sky-500/15 text-sky-300',
    ring: 'group-hover:border-sky-400/40',
    skills: ['Pan', 'Zoom'],
  },
  {
    id: 'nmpz',
    title: 'NMPZ',
    tagline: 'No move. No pan. No zoom.',
    description: 'One frozen view. Five rounds. Trust your gut and pick a spot.',
    rounds: 5,
    timed: true,
    icon: EyeOff,
    accent: 'from-rose-400 to-orange-400',
    iconBg: 'bg-rose-500/15 text-rose-300',
    ring: 'group-hover:border-rose-400/40',
    skills: ['One look'],
  },
  {
    id: 'streak',
    title: 'Country Streak',
    tagline: 'How long can you last?',
    description: 'Pin the right country to keep your run alive. One miss ends it.',
    rounds: null,
    timed: false,
    icon: Flame,
    accent: 'from-amber-300 to-orange-500',
    iconBg: 'bg-amber-500/15 text-amber-300',
    ring: 'group-hover:border-amber-400/40',
    skills: ['Endless', 'Countries'],
  },
  {
    id: 'practice',
    title: 'Practice',
    tagline: 'No clock. No pressure.',
    description: 'Unlimited rounds to sharpen your eye. End whenever you like.',
    rounds: null,
    timed: false,
    icon: InfinityIcon,
    accent: 'from-teal-300 to-emerald-400',
    iconBg: 'bg-teal-500/15 text-teal-300',
    ring: 'group-hover:border-teal-400/40',
    skills: ['Endless', 'Untimed'],
  },
  {
    id: 'daily',
    title: 'Daily Challenge',
    tagline: 'Same world, every day',
    description: 'Five deterministic drops, refreshed at midnight UTC. One shot at glory.',
    rounds: 5,
    timed: true,
    icon: CalendarDays,
    accent: 'from-indigo-300 to-violet-400',
    iconBg: 'bg-indigo-500/15 text-indigo-300',
    ring: 'group-hover:border-indigo-400/40',
    skills: ['Daily', 'Shared'],
  },
];

export const MODE_BY_ID = Object.fromEntries(MODES.map((mode) => [mode.id, mode])) as Record<
  GameMode,
  ModeDefinition
>;

export const MODE_LABEL: Record<GameMode, string> = {
  classic: 'Classic',
  'no-move': 'No Move',
  nmpz: 'NMPZ',
  streak: 'Country Streak',
  practice: 'Practice',
  daily: 'Daily Challenge',
};
