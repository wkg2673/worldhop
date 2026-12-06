import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock3,
  Compass,
  Crown,
  Home,
  MapPin,
  RotateCcw,
  Share2,
  Sparkles,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import { useSettings } from '../../context/SettingsContext';
import { useToast } from '../../context/ToastContext';
import { MODE_BY_ID, MODE_LABEL } from '../../data/modes';
import { TIER_STYLES } from '../../data/achievements';
import { getProvider } from '../../providers';
import { shareResults } from '../../lib/share';
import {
  cn,
  formatDate,
  formatDistance,
  formatDuration,
  formatInt,
  formatScore,
  scoreTone,
} from '../../lib/utils';
import type { AchievementDefinition, GameSession } from '../../types';
import { AnimatedNumber } from '../ui/AnimatedNumber';
import { Button } from '../ui/Button';
import { Chip } from '../ui/Chip';
import { Logo } from '../ui/Logo';
import { ProgressBar } from '../ui/ProgressBar';
import { ResultsMap } from '../game/GameMap';

interface ResultsScreenProps {
  session: GameSession;
  unlocked: AchievementDefinition[];
  onReplay: () => void;
  onMenu: () => void;
  onAchievements: () => void;
}

export function ResultsScreen({
  session,
  unlocked,
  onReplay,
  onMenu,
  onAchievements,
}: ResultsScreenProps) {
  const { settings } = useSettings();
  const { progress } = useProgress();
  const { toast } = useToast();
  const [sharing, setSharing] = useState(false);
  const mode = MODE_BY_ID[session.mode];
  const ModeIcon = mode.icon;
  const provider = getProvider(session.providerId);
  const isStreak = session.mode === 'streak';

  const scores = session.results.map((result) => result.score);
  const bestRound = scores.length ? Math.max(...scores) : 0;
  const worstRound = scores.length ? Math.min(...scores) : 0;
  const average = session.results.length ? session.totalScore / session.results.length : 0;
  const timedRounds = session.results.filter((result) => !result.timedOut);
  const averageTime = timedRounds.length
    ? timedRounds.reduce((sum, result) => sum + result.timeMs, 0) / timedRounds.length / 1000
    : 0;

  const previousBest = useMemo(() => {
    const entries = progress.history.filter(
      (entry) =>
        entry.id !== session.id &&
        entry.mode === session.mode &&
        entry.rounds >= 5,
    );
    return entries.length ? Math.max(...entries.map((entry) => entry.score)) : 0;
  }, [progress.history, session.id, session.mode]);

  const newBest =
    !isStreak && session.results.length >= 5 && session.totalScore > previousBest;

  const headline = isStreak
    ? `${session.results.length}`
    : formatScore(session.totalScore);
  const headlineLabel = isStreak
    ? `countr${session.results.length === 1 ? 'y' : 'ies'} in a row`
    : `out of ${formatScore(session.maxScore)} points`;

  const handleShare = async () => {
    setSharing(true);
    const outcome = await shareResults(session, settings.units);
    setSharing(false);
    if (outcome === 'shared') toast({ title: 'Results shared', tone: 'success' });
    else if (outcome === 'copied')
      toast({
        title: 'Results copied',
        description: 'Paste them anywhere you like.',
        tone: 'success',
      });
    else if (outcome === 'cancelled') return;
    else
      toast({
        title: 'Could not share',
        description: 'Clipboard access was blocked by the browser.',
        tone: 'error',
      });
  };

  return (
    <div className="relative min-h-dvh overflow-x-hidden pb-16">
      <header className="safe-top relative z-20 px-4 pb-2 pt-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <button type="button" onClick={onMenu} aria-label="WORLDHOP home">
            <Logo />
          </button>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={onMenu}>
              <Home className="h-4 w-4" />
              <span className="hidden sm:inline">Menu</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={() => void handleShare()} loading={sharing}>
              <Share2 className="h-3.5 w-3.5" />
              Share
            </Button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pt-4 sm:px-6 lg:px-8">
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-[2rem] border border-white/10 p-6 shadow-[0_40px_120px_-60px_rgba(139,92,246,0.9)] sm:p-9"
        >
          <div
            className={cn(
              'absolute inset-0 bg-gradient-to-br',
              isStreak ? 'from-amber-500/15 via-ink-900 to-orange-500/5' : 'from-violet-600/20 via-ink-900 to-teal-500/10',
            )}
          />
          <div className="absolute -right-24 -top-28 h-72 w-72 rounded-full bg-violet-500/25 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-teal-400/15 blur-3xl" />
          <div className="noise absolute inset-0" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Chip tone={isStreak ? 'amber' : 'violet'}>
                  <ModeIcon className="h-3 w-3" />
                  {MODE_LABEL[session.mode]}
                </Chip>
                <Chip>{formatDate(session.finishedAt)}</Chip>
                <Chip>{provider.shortName}</Chip>
                {newBest ? (
                  <Chip tone="teal">
                    <Sparkles className="h-3 w-3" />
                    New personal best
                  </Chip>
                ) : null}
              </div>
              <h1 className="mt-4 font-display text-6xl font-semibold leading-none tracking-tight text-white sm:text-7xl">
                {isStreak ? (
                  <AnimatedNumber value={session.results.length} />
                ) : (
                  <AnimatedNumber value={session.totalScore} />
                )}
              </h1>
              <p className="mt-2 text-sm text-white/50">
                {headlineLabel}
                {isStreak ? ` · ${formatScore(session.totalScore)} points earned` : ''}
              </p>
            </div>

            <div className="flex flex-col items-start gap-2 sm:items-end">
              <div className="flex items-center gap-2">
                <div className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-right backdrop-blur-md">
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/35">
                    Avg / round
                  </p>
                  <p className="font-display text-lg font-semibold text-white">
                    {formatScore(average)}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-right backdrop-blur-md">
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/35">
                    Avg time
                  </p>
                  <p className="font-display text-lg font-semibold text-white">
                    {averageTime ? formatDuration(averageTime) : '—'}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={onMenu}>
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Menu
                </Button>
                <Button variant="mint" size="sm" onClick={onReplay}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Play again
                </Button>
              </div>
            </div>
          </div>

          <div className="relative mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-white/[0.07] bg-black/20 px-3 py-2.5 backdrop-blur-md">
              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/35">Distance</p>
              <p className="mt-1 font-display text-sm font-semibold text-white">
                {formatDistance(session.totalDistanceKm, settings.units)}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-black/20 px-3 py-2.5 backdrop-blur-md">
              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/35">Best round</p>
              <p className="mt-1 font-display text-sm font-semibold text-teal-200">
                {formatScore(bestRound)}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-black/20 px-3 py-2.5 backdrop-blur-md">
              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/35">Toughest round</p>
              <p className="mt-1 font-display text-sm font-semibold text-rose-200/90">
                {formatScore(worstRound)}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-black/20 px-3 py-2.5 backdrop-blur-md">
              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/35">Rounds</p>
              <p className="mt-1 font-display text-sm font-semibold text-white">
                {session.results.length}
              </p>
            </div>
          </div>
        </motion.section>

        {unlocked.length ? (
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mt-5 rounded-3xl border border-amber-300/20 bg-gradient-to-r from-amber-400/[0.09] via-ink-900 to-violet-500/[0.07] p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-amber-400/15 text-amber-300">
                  <Trophy className="h-4 w-4" />
                </span>
                <p className="font-display text-sm font-semibold text-white">
                  {unlocked.length === 1 ? 'Achievement unlocked' : `${unlocked.length} achievements unlocked`}
                </p>
              </div>
              <button
                type="button"
                onClick={onAchievements}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-200/80 transition hover:text-amber-100"
              >
                View all
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {unlocked.map((achievement) => {
                const tier = TIER_STYLES[achievement.tier];
                return (
                  <div
                    key={achievement.id}
                    className={cn(
                      'flex items-center gap-3 rounded-2xl border px-3 py-2.5',
                      tier.border,
                      tier.bg,
                    )}
                  >
                    <Trophy className={cn('h-4 w-4 shrink-0', tier.text)} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{achievement.title}</p>
                      <p className="truncate text-[11px] text-white/40">{achievement.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.section>
        ) : null}

        <div className="mt-6 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-display text-lg font-semibold text-white">Round by round</h2>
              <span className="text-[11px] text-white/35">Lower is closer · higher is better</span>
            </div>
            <div className="space-y-2">
              {session.results.map((result, index) => {
                const tone = scoreTone(result.score);
                const roundCorrect = result.countryCorrect;
                return (
                  <motion.div
                    key={`${result.location.id}-${index}`}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + index * 0.05 }}
                    className="glass rounded-2xl p-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] font-display text-xs font-semibold text-white/60">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-sm font-semibold text-white">
                            {result.location.place}
                          </p>
                          {isStreak ? (
                            roundCorrect ? (
                              <Check className="h-3.5 w-3.5 shrink-0 text-teal-300" />
                            ) : (
                              <X className="h-3.5 w-3.5 shrink-0 text-rose-300" />
                            )
                          ) : null}
                        </div>
                        <p className="truncate text-[11px] text-white/40">
                          {result.location.region}, {result.location.country}
                          {result.timedOut ? ' · timed out' : ''}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className={cn('font-display text-base font-semibold', tone.text)}>
                          {formatScore(result.score)}
                        </p>
                        <p className="text-[10px] text-white/35">
                          {formatDistance(result.distanceKm, settings.units)}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2.5 flex items-center gap-3">
                      <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          className={cn('h-full rounded-full bg-gradient-to-r', tone.bar)}
                          style={{ width: `${(result.score / 5000) * 100}%` }}
                        />
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] tabular-nums text-white/30">
                        <Clock3 className="h-3 w-3" />
                        {formatDuration(result.timeMs / 1000)}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>

          <div className="space-y-5">
            <section className="glass overflow-hidden rounded-3xl p-2">
              <div className="flex items-center justify-between px-3 py-2">
                <div className="flex items-center gap-2 text-white/60">
                  <Compass className="h-4 w-4 text-violet-300" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em]">
                    Route of the run
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-white/30">
                  {formatInt(session.totalDistanceKm)} km flown
                </span>
              </div>
              <ResultsMap results={session.results} className="h-[300px] rounded-2xl" />
            </section>

            <section className="glass rounded-3xl p-5">
              <div className="flex items-center gap-2">
                <Crown className="h-4 w-4 text-amber-300" />
                <h2 className="font-display text-sm font-semibold text-white">Run highlights</h2>
              </div>
              <div className="mt-3 space-y-2.5">
                {session.results
                  .map((result, index) => ({ result, index }))
                  .sort((a, b) => b.result.score - a.result.score)
                  .slice(0, 3)
                  .map(({ result, index }) => {
                    const tone = scoreTone(result.score);
                    return (
                      <div key={index} className="flex items-center gap-3">
                        <span className="grid h-6 w-6 place-items-center rounded-lg bg-white/[0.05] text-[10px] font-bold text-white/45">
                          {index + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-white/80">
                            {result.location.place}
                          </p>
                          <ProgressBar value={result.score} max={5000} className="mt-1.5 h-1" />
                        </div>
                        <span className={cn('text-xs font-bold tabular-nums', tone.text)}>
                          {formatScore(result.score)}
                        </span>
                      </div>
                    );
                  })}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2">
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/30">
                    Best round
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-white">
                    <Target className="h-3 w-3 text-teal-300" />
                    {formatScore(bestRound)} pts
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2">
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/30">
                    Daily streak
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-white">
                    <MapPin className="h-3 w-3 text-violet-300" />
                    {progress.stats.dailyStreak} {progress.stats.dailyStreak === 1 ? 'day' : 'days'}
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-4 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/30">
                The world is waiting
              </p>
              <p className="mt-1 text-sm text-white/55">
                Every run sharpens your eye. Ready for another hop?
              </p>
              <div className="mt-3 flex justify-center gap-2">
                <Button variant="primary" size="sm" onClick={onReplay}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Play again
                </Button>
                <Button variant="outline" size="sm" onClick={onMenu}>
                  Choose a mode
                </Button>
              </div>
            </section>
          </div>
        </div>

        <div className="mt-10 flex items-center justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.06] bg-white/[0.02] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/25">
            <Compass className="h-3.5 w-3.5" />
            {headline} · {MODE_LABEL[session.mode]} · WORLDHOP
          </span>
        </div>
      </main>
    </div>
  );
}
