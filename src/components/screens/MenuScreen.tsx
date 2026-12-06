import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Compass,
  Flame,
  FlaskConical,
  Lock,
  MapPin,
  Play,
  Settings2,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import { useSettings } from '../../context/SettingsContext';
import { ACHIEVEMENTS, TIER_STYLES } from '../../data/achievements';
import { MODES } from '../../data/modes';
import {
  dailyCompleted,
  bestScoreForMode,
  lastPlayedForMode,
} from '../../lib/progress';
import {
  dailyDateLabel,
  formatCountdown,
  msUntilNextDaily,
  utcDateKey,
} from '../../lib/daily';
import { getProvider } from '../../providers';
import type { AchievementDefinition, GameMode } from '../../types';
import {
  cn,
  formatDateShort,
  formatInt,
  formatScore,
  relativeTime,
} from '../../lib/utils';
import { TopBar, type NavTarget } from '../layout/TopBar';
import { WorldMapPanel } from '../menu/WorldMapPanel';
import { Button } from '../ui/Button';
import { Chip } from '../ui/Chip';
import { GitHubCredit } from '../ui/GitHubCredit';
import { ProgressBar } from '../ui/ProgressBar';

interface MenuScreenProps {
  onStart: (mode: GameMode) => void;
  onNavigate: (target: NavTarget) => void;
}

function DailyCard({
  onStart,
  today,
  countdown,
}: {
  onStart: () => void;
  today: string;
  countdown: string;
}) {
  const { progress } = useProgress();
  const done = dailyCompleted(progress, today);
  const best = progress.daily.scores[today] ?? 0;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      className="relative overflow-hidden rounded-3xl border border-indigo-300/20 bg-gradient-to-br from-indigo-500/[0.16] via-ink-900 to-violet-600/[0.1] p-5 sm:p-6"
    >
      <div className="absolute -right-16 -top-20 h-48 w-48 rounded-full bg-indigo-400/20 blur-3xl" />
      <div className="noise absolute inset-0" />
      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-2xl border border-indigo-300/25 bg-indigo-400/15 text-indigo-200">
            <CalendarDays className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-indigo-200/60">
              Daily challenge
            </p>
            <p className="font-display text-base font-semibold text-white">
              {dailyDateLabel(today)}
            </p>
          </div>
        </div>
        {done ? (
          <Chip tone="teal">
            <Check className="h-3 w-3" />
            Complete
          </Chip>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/25 px-2.5 py-1 text-[10px] font-bold tabular-nums text-white/50">
            <Clock3 className="h-3 w-3" />
            {countdown}
          </span>
        )}
      </div>

      <p className="relative mt-4 font-display text-2xl font-semibold leading-tight text-white">
        Five drops. Same world.
        <br />
        <span className="text-indigo-200/80">One shot at the record.</span>
      </p>
      <p className="relative mt-2 text-xs leading-relaxed text-white/40">
        {done
          ? `Today's best: ${formatScore(best)} / 25,000. Replays keep your highest score.`
          : `The same five locations for everyone, refreshed at 00:00 UTC. Current streak: ${progress.daily.streak} ${progress.daily.streak === 1 ? 'day' : 'days'}.`}
      </p>

      <div className="relative mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/35">
          <Flame className="h-3.5 w-3.5 text-amber-300" />
          {progress.daily.streak} day streak
        </div>
        <Button variant={done ? 'secondary' : 'mint'} size="sm" onClick={onStart}>
          {done ? 'Replay daily' : 'Play daily'}
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </motion.section>
  );
}

function AchievementRow({
  achievement,
  unlockedAt,
  value,
}: {
  achievement: AchievementDefinition;
  unlockedAt: string | null;
  value: number;
}) {
  const tier = TIER_STYLES[achievement.tier];
  const unlocked = Boolean(unlockedAt);
  return (
    <div className="flex items-center gap-3 border-b border-white/[0.05] py-2.5 last:border-0">
      <span
        className={cn(
          'grid h-9 w-9 shrink-0 place-items-center rounded-xl border',
          unlocked ? cn(tier.bg, tier.border) : 'border-white/[0.07] bg-white/[0.025]',
        )}
      >
        {unlocked ? (
          <Trophy className={cn('h-4 w-4', tier.text)} />
        ) : (
          <Lock className="h-3.5 w-3.5 text-white/20" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className={cn('truncate text-xs font-semibold', unlocked ? 'text-white' : 'text-white/55')}>
            {achievement.title}
          </p>
          <span className={cn('shrink-0 text-[9px] font-bold uppercase tracking-[0.1em]', unlocked ? tier.text : 'text-white/25')}>
            {unlocked ? tier.label : `${Math.min(99, Math.round((value / achievement.target) * 100))}%`}
          </span>
        </div>
        <div className="mt-1 flex items-center gap-2">
          {unlocked ? (
            <p className="truncate text-[10px] text-white/30">
              Unlocked {unlockedAt ? formatDateShort(unlockedAt) : ''}
            </p>
          ) : (
            <>
              <ProgressBar
                value={value}
                max={achievement.target}
                className="h-1 max-w-[140px]"
                barClassName="from-violet-400 to-teal-300"
              />
              <p className="truncate text-[10px] text-white/30">
                {formatInt(value)} / {formatInt(achievement.target)}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function MenuScreen({ onStart, onNavigate }: MenuScreenProps) {
  const { progress } = useProgress();
  const { settings } = useSettings();
  const provider = getProvider(settings.provider);
  const demo = provider.id === 'demo';
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const today = utcDateKey(now);
  const countdown = formatCountdown(msUntilNextDaily(now));
  const dailyDone = dailyCompleted(progress, today);

  const recentAchievements = useMemo(() => {
    const unlocked = ACHIEVEMENTS.filter((achievement) => progress.achievements[achievement.id])
      .sort((a, b) =>
        (progress.achievements[b.id] ?? '').localeCompare(progress.achievements[a.id] ?? ''),
      )
      .slice(0, 3);

    const closest = ACHIEVEMENTS.filter((achievement) => !progress.achievements[achievement.id])
      .map((achievement) => ({
        achievement,
        value: Math.min(achievement.metric(progress), achievement.target),
        ratio: Math.min(1, achievement.metric(progress) / achievement.target),
      }))
      .sort((a, b) => b.ratio - a.ratio)
      .slice(0, Math.max(0, 3 - unlocked.length));

    return [
      ...unlocked.map((achievement) => ({
        achievement,
        unlockedAt: progress.achievements[achievement.id] ?? null,
        value: achievement.target,
      })),
      ...closest.map((entry) => ({
        achievement: entry.achievement,
        unlockedAt: null,
        value: entry.value,
      })),
    ].slice(0, 3);
  }, [progress]);

  return (
    <div className="relative min-h-dvh pb-20">
      <TopBar active="play" onNavigate={onNavigate} />

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
        <section className="grid items-center gap-10 pb-12 pt-4 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8 lg:pb-16 lg:pt-8">
          <div className="relative">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Chip tone="teal">
                <Sparkles className="h-3 w-3" />
                Real 360° places · no account needed
              </Chip>
              <h1 className="mt-5 font-display text-[2.75rem] font-semibold leading-[0.98] tracking-[-0.02em] text-white sm:text-6xl lg:text-[4.4rem]">
                Guess the world.
                <br />
                <span className="text-gradient">One hop at a time.</span>
              </h1>
              <p className="mt-5 max-w-lg text-sm leading-relaxed text-white/50 sm:text-base">
                Explore real 360° photography from across the globe, read the details, and drop
                your pin. Five rounds, 25,000 points, and a world of second guesses.
              </p>

              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
                <Button
                  size="lg"
                  variant="primary"
                  onClick={() => onStart('classic')}
                  className="sm:min-w-[190px]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Play Classic
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() => onStart('daily')}
                  className="sm:min-w-[200px]"
                >
                  <CalendarDays className="h-4 w-4 text-indigo-300" />
                  Daily Challenge
                  {dailyDone ? (
                    <Check className="h-3.5 w-3.5 text-teal-300" />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-300" />
                  )}
                </Button>
              </div>

              <div className="mt-7 grid max-w-md grid-cols-3 divide-x divide-white/[0.08] rounded-2xl border border-white/[0.07] bg-white/[0.025] backdrop-blur-xl">
                <div className="px-4 py-3">
                  <p className="font-display text-xl font-semibold text-white">
                    {formatInt(progress.stats.gamesPlayed)}
                  </p>
                  <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white/30">
                    Games
                  </p>
                </div>
                <div className="px-4 py-3">
                  <p className="font-display text-xl font-semibold text-white">
                    {progress.stats.bestGameScore
                      ? formatScore(progress.stats.bestGameScore)
                      : '—'}
                  </p>
                  <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white/30">
                    Best game
                  </p>
                </div>
                <div className="px-4 py-3">
                  <p className="font-display text-xl font-semibold text-white">
                    {progress.stats.dailyStreak}
                  </p>
                  <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white/30">
                    Day streak
                  </p>
                </div>
              </div>

              <div
                className={cn(
                  'mt-4 flex items-start gap-2.5 rounded-2xl border px-3.5 py-3',
                  demo
                    ? 'border-amber-300/20 bg-amber-400/[0.06]'
                    : 'border-teal-300/20 bg-teal-400/[0.05]',
                )}
              >
                {demo ? (
                  <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                ) : (
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-white/65">
                    {demo
                      ? 'Demo mode: bundled 360° panoramas'
                      : `${provider.name} imagery active`}
                  </p>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-white/35">
                    {demo
                      ? 'Real photos from Wikimedia Commons with look-around only. Switch to Panoramax, KartaView or Mapillary for free street-level imagery.'
                      : 'Free street-level imagery is ready. Use the arrows to move where the provider has connected pictures.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('settings')}
                  className="shrink-0 rounded-lg border border-white/10 bg-white/[0.04] p-1.5 text-white/40 transition hover:border-white/20 hover:text-white"
                  aria-label="Configure imagery"
                >
                  <Settings2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          </div>

          <WorldMapPanel />
        </section>

        <section className="pb-12">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300/70">
                Pick your pace
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Six ways to hop
              </h2>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-white/35">
              From a leisurely roam to a frozen single glance. Records are kept per mode.
            </p>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {MODES.map((mode, index) => {
              const Icon = mode.icon;
              const best = bestScoreForMode(progress, mode.id);
              const last = lastPlayedForMode(progress, mode.id);
              const record =
                best > 0
                  ? mode.id === 'streak'
                    ? `${best} streak`
                    : formatScore(best)
                  : null;
              return (
                <motion.button
                  key={mode.id}
                  type="button"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-30px' }}
                  transition={{ delay: Math.min(index * 0.04, 0.2) }}
                  whileHover={{ y: -3 }}
                  onClick={() => onStart(mode.id)}
                  className={cn(
                    'group glass relative overflow-hidden rounded-3xl p-5 text-left transition-colors',
                    mode.ring,
                  )}
                >
                  <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/[0.03] blur-xl transition group-hover:bg-violet-400/10" />
                  <div className="relative flex items-start justify-between gap-3">
                    <span className={cn('grid h-11 w-11 place-items-center rounded-2xl', mode.iconBg)}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="flex flex-col items-end gap-1.5">
                      {mode.id === 'daily' ? (
                        dailyDone ? (
                          <Chip tone="teal">Done</Chip>
                        ) : (
                          <Chip tone="violet">Today</Chip>
                        )
                      ) : record ? (
                        <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-white/40">
                          Best {record}
                        </span>
                      ) : null}
                      <ChevronRight className="h-4 w-4 text-white/15 transition group-hover:translate-x-0.5 group-hover:text-white/50" />
                    </div>
                  </div>

                  <div className="relative mt-4">
                    <p className="font-display text-lg font-semibold text-white">{mode.title}</p>
                    <p className="mt-0.5 text-[11px] font-medium text-white/40">{mode.tagline}</p>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/35">
                      {mode.description}
                    </p>
                  </div>

                  <div className="relative mt-4 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-md border border-white/[0.07] bg-white/[0.03] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-white/40">
                      {mode.rounds ? `${mode.rounds} rounds` : 'Endless'}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md border border-white/[0.07] bg-white/[0.03] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-white/40">
                      {mode.id === 'daily' ? 'Daily' : mode.timed ? 'Timed' : 'Relaxed'}
                    </span>
                    {mode.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-white/[0.07] bg-white/[0.03] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-white/35"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  {last ? (
                    <p className="relative mt-3 text-[10px] text-white/25">
                      Last played {relativeTime(last)}
                    </p>
                  ) : (
                    <p className="relative mt-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-white/25">
                      Not played yet
                    </p>
                  )}
                </motion.button>
              );
            })}
          </div>
        </section>

        <section className="grid gap-4 pb-12 lg:grid-cols-[0.9fr_1.1fr]">
          <DailyCard onStart={() => onStart('daily')} today={today} countdown={countdown} />

          <motion.section
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            className="glass rounded-3xl p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-amber-300/60">
                  Trophy room
                </p>
                <h2 className="mt-1 font-display text-lg font-semibold text-white">
                  {recentAchievements.some((entry) => entry.unlockedAt)
                    ? 'Recent achievements'
                    : 'Closest achievements'}
                </h2>
              </div>
              <Button variant="ghost" size="sm" onClick={() => onNavigate('achievements')}>
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>

            <div className="mt-3">
              {recentAchievements.map(({ achievement, unlockedAt, value }) => (
                <AchievementRow
                  key={achievement.id}
                  achievement={achievement}
                  unlockedAt={unlockedAt}
                  value={value}
                />
              ))}
            </div>

            <div className="mt-3 flex items-center gap-3">
              <ProgressBar
                value={Object.keys(progress.achievements).length}
                max={ACHIEVEMENTS.length}
                className="h-1.5 flex-1"
                barClassName="from-amber-300 to-orange-400"
              />
              <span className="shrink-0 text-[10px] font-semibold tabular-nums text-white/35">
                {Object.keys(progress.achievements).length}/{ACHIEVEMENTS.length}
              </span>
            </div>
          </motion.section>
        </section>

        <section className="relative overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.02] px-5 py-5 sm:px-7">
          <div className="grid gap-5 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-violet-500/10 text-violet-300">
                <Compass className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">Explore</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-white/35">
                  Look around real 360° places. Spot road signs, plates, plants and architecture.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-teal-500/10 text-teal-300">
                <MapPin className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">Drop a pin</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-white/35">
                  Pan and zoom the map, click or drag your pin, then confirm your guess.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-500/10 text-amber-300">
                <Trophy className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">Chase the perfect hop</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-white/35">
                  Up to 5,000 points per round, 25,000 per game. Build streaks and unlock badges.
                </p>
              </div>
            </div>
          </div>
        </section>

        <footer className="mt-10 flex flex-col items-center gap-2 text-center">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/25">
            <Compass className="h-3.5 w-3.5" />
            WORLDHOP · Guess the world
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] font-medium text-white/30">
            <span>Created by</span>
            <GitHubCredit />
          </div>
          <p className="max-w-xl text-[10px] leading-relaxed text-white/25">
            Demo imagery © its Wikimedia Commons photographers, used under CC licences. Panoramax
            imagery © its contributors. KartaView imagery © Grab and KartaView Contributors.
            Mapillary imagery © its contributors. WORLDHOP is an independent fan-made project and
            is not affiliated with GeoGuessr.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-violet-200/60 transition hover:text-violet-100"
          >
            Settings & photo credits
            <ArrowRight className="h-3 w-3" />
          </button>
        </footer>
      </main>
    </div>
  );
}
