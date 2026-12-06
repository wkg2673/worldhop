import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarDays,
  Compass,
  Crown,
  Flame,
  Gamepad2,
  Globe2,
  History,
  MapPin,
  Play,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import { useSettings } from '../../context/SettingsContext';
import { MODES } from '../../data/modes';
import { ACHIEVEMENTS } from '../../data/achievements';
import type { GameMode } from '../../types';
import { bestScoreForMode, dailyCompleted, lastPlayedForMode } from '../../lib/progress';
import { utcDateKey } from '../../lib/daily';
import {
  cn,
  formatDistance,
  formatInt,
  formatScore,
  relativeTime,
} from '../../lib/utils';
import { TopBar, type NavTarget } from '../layout/TopBar';
import { Button } from '../ui/Button';
import { Chip } from '../ui/Chip';
import { ProgressBar } from '../ui/ProgressBar';

interface StatsScreenProps {
  onNavigate: (target: NavTarget) => void;
  onPlay: (mode: GameMode) => void;
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  accent = 'text-violet-300',
  delay = 0,
}: {
  icon: typeof Target;
  label: string;
  value: string;
  sub?: string;
  accent?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="glass relative overflow-hidden rounded-2xl p-4"
    >
      <div className={cn('absolute -right-6 -top-6 h-20 w-20 rounded-full bg-current opacity-[0.06] blur-2xl', accent)} />
      <div className="relative flex items-center justify-between">
        <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/35">{label}</span>
        <Icon className={cn('h-4 w-4', accent)} />
      </div>
      <p className="relative mt-3 font-display text-2xl font-semibold text-white">{value}</p>
      {sub ? <p className="relative mt-0.5 text-[11px] text-white/35">{sub}</p> : null}
    </motion.div>
  );
}

export function StatsScreen({ onNavigate, onPlay }: StatsScreenProps) {
  const { progress } = useProgress();
  const { settings } = useSettings();
  const stats = progress.stats;
  const today = utcDateKey();
  const dailyDone = dailyCompleted(progress, today);
  const unlockedCount = Object.keys(progress.achievements).length;

  return (
    <div className="relative min-h-dvh pb-16">
      <TopBar active="stats" onNavigate={onNavigate} />

      <main className="relative z-10 mx-auto max-w-6xl px-4 pt-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Chip tone="violet">
              <Compass className="h-3 w-3" />
              Player record
            </Chip>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Your journey so far
            </h1>
            <p className="mt-2 max-w-xl text-sm text-white/45">
              Every round, every country, every near miss — stored locally on this device.
            </p>
          </div>
          <Button variant="mint" size="md" onClick={() => onPlay('classic')}>
            <Play className="h-4 w-4" />
            Play a round
          </Button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          <StatCard
            icon={Gamepad2}
            label="Games played"
            value={formatInt(stats.gamesPlayed)}
            sub={stats.gamesPlayed ? 'Keep hopping' : 'Your first run awaits'}
            delay={0}
          />
          <StatCard
            icon={Compass}
            label="Rounds played"
            value={formatInt(stats.roundsPlayed)}
            sub="Across every mode"
            accent="text-teal-300"
            delay={0.04}
          />
          <StatCard
            icon={Crown}
            label="Best game"
            value={stats.bestGameScore ? formatScore(stats.bestGameScore) : '—'}
            sub={stats.bestGameScore ? 'out of 25,000' : '5-round runs only'}
            accent="text-amber-300"
            delay={0.08}
          />
          <StatCard
            icon={Target}
            label="Best round"
            value={stats.bestRoundScore ? formatScore(stats.bestRoundScore) : '—'}
            sub="out of 5,000"
            accent="text-mint-300"
            delay={0.12}
          />
          <StatCard
            icon={Sparkles}
            label="Perfect drops"
            value={formatInt(stats.perfectRounds)}
            sub="Exact 5,000s"
            accent="text-fuchsia-300"
            delay={0.16}
          />
          <StatCard
            icon={Globe2}
            label="Distance guessed"
            value={formatDistance(stats.totalDistanceKm, settings.units)}
            sub="Every miss counts"
            accent="text-sky-300"
            delay={0.2}
          />
          <StatCard
            icon={Target}
            label="Bullseyes"
            value={formatInt(stats.bullseyes)}
            sub="Guesses within 1 km"
            accent="text-teal-300"
            delay={0.24}
          />
          <StatCard
            icon={Flame}
            label="Best country streak"
            value={formatInt(stats.bestStreak)}
            sub={stats.bestStreak ? 'Countries in a row' : 'Country Streak mode'}
            accent="text-orange-300"
            delay={0.28}
          />
          <StatCard
            icon={CalendarDays}
            label="Daily streak"
            value={formatInt(stats.dailyStreak)}
            sub={dailyDone ? 'Today complete' : 'Today still open'}
            accent="text-indigo-300"
            delay={0.32}
          />
          <StatCard
            icon={Trophy}
            label="Achievements"
            value={`${unlockedCount}/${ACHIEVEMENTS.length}`}
            sub="Badges collected"
            accent="text-yellow-300"
            delay={0.36}
          />
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
          <section className="glass rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Crown className="h-4 w-4 text-amber-300" />
                <h2 className="font-display text-lg font-semibold text-white">Mode records</h2>
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/30">
                Personal bests
              </span>
            </div>
            <div className="mt-4 space-y-2">
              {MODES.map((mode) => {
                const Icon = mode.icon;
                const best = bestScoreForMode(progress, mode.id);
                const last = lastPlayedForMode(progress, mode.id);
                const missingDaily = mode.id === 'daily' && !dailyDone;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onPlay(mode.id)}
                    className="group flex w-full items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-left transition hover:border-white/15 hover:bg-white/[0.05]"
                  >
                    <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl', mode.iconBg)}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-semibold text-white">{mode.title}</p>
                        {missingDaily ? <span className="h-1.5 w-1.5 rounded-full bg-teal-300" /> : null}
                      </div>
                      <p className="truncate text-[10px] text-white/35">
                        {last ? `Last played ${relativeTime(last)}` : 'Not played yet'}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-display text-sm font-semibold text-white/85">
                        {best > 0
                          ? mode.id === 'streak'
                            ? `${best} streak`
                            : formatScore(best)
                          : '—'}
                      </p>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-white/25">
                        {mode.id === 'streak' ? 'best run' : 'best score'}
                      </p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-white/20 transition group-hover:translate-x-0.5 group-hover:text-white/60" />
                  </button>
                );
              })}
            </div>
          </section>

          <section className="glass flex flex-col rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-violet-300" />
                <h2 className="font-display text-lg font-semibold text-white">Recent games</h2>
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/30">
                Last {Math.min(progress.history.length, 10)}
              </span>
            </div>

            {progress.history.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 py-14 text-center">
                <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.03]">
                  <Globe2 className="h-6 w-6 text-white/25" />
                </span>
                <div>
                  <p className="font-display text-base font-semibold text-white">No hops yet</p>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-white/40">
                    Finish a game and your results, best rounds and records will appear here.
                  </p>
                </div>
                <Button variant="primary" size="sm" onClick={() => onPlay('classic')}>
                  <Play className="h-3.5 w-3.5" />
                  Start your first game
                </Button>
              </div>
            ) : (
              <div className="mt-4 space-y-2">
                {progress.history.slice(0, 10).map((entry) => {
                  const mode = MODES.find((item) => item.id === entry.mode);
                  const Icon = mode?.icon ?? Compass;
                  return (
                    <div
                      key={entry.id}
                      className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5"
                    >
                      <span
                        className={cn(
                          'grid h-8 w-8 shrink-0 place-items-center rounded-lg',
                          mode?.iconBg ?? 'bg-white/[0.05] text-white/40',
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-white">
                          {mode?.title ?? entry.mode}
                        </p>
                        <p className="truncate text-[10px] text-white/35">
                          {relativeTime(entry.date)} · {entry.rounds} rounds ·{' '}
                          {formatDistance(entry.totalDistanceKm, settings.units)}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-display text-sm font-semibold tabular-nums text-white/85">
                          {entry.mode === 'streak'
                            ? `${entry.rounds} streak`
                            : formatScore(entry.score)}
                        </p>
                        <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-white/25">
                          {entry.mode === 'streak' ? 'run' : `of ${formatScore(entry.maxScore)}`}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-auto pt-4">
              <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3">
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-white/35">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3 w-3 text-violet-300" />
                    Achievement progress
                  </span>
                  <span>{unlockedCount}/{ACHIEVEMENTS.length}</span>
                </div>
                <ProgressBar
                  value={unlockedCount}
                  max={ACHIEVEMENTS.length}
                  className="mt-2"
                />
                <button
                  type="button"
                  onClick={() => onNavigate('achievements')}
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-violet-200/80 transition hover:text-violet-100"
                >
                  View achievements
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
