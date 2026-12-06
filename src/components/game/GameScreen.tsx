import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  Clock,
  EyeOff,
  Flag,
  Flame,
  Footprints,
  Loader2,
  MapPin,
  RotateCcw,
  Sparkles,
  TimerOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGame } from '../../hooks/useGame';
import { useSettings } from '../../context/SettingsContext';
import { MODE_BY_ID } from '../../data/modes';
import type { GameMode, GameSession, RoundResult } from '../../types';
import {
  cn,
  formatDistance,
  formatDuration,
  formatScore,
  scoreTone,
} from '../../lib/utils';
import { AnimatedNumber } from '../ui/AnimatedNumber';
import { Button } from '../ui/Button';
import { Chip } from '../ui/Chip';
import { Modal } from '../ui/Modal';
import { GuessMap } from './GameMap';
import { PanoViewport } from './PanoViewport';

interface GameScreenProps {
  mode: GameMode;
  onExit: () => void;
  onComplete: (session: GameSession) => void;
}

function constraintHint(mode: GameMode, demo: boolean, canNavigate: boolean): string {
  if (mode === 'nmpz') return 'Frozen view — no move, pan or zoom';
  if (mode === 'no-move') return 'Look around freely — movement is locked';
  if (demo) return 'Look around — demo panoramas stay on one spot';
  if (canNavigate) return 'Drag to look around · use the arrows to move';
  return 'Drag to look around';
}

function RoundDots({ rounds, completed }: { rounds: number | null; completed: number }) {
  const total = rounds ?? Math.max(5, completed + 1);
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: total }).map((_, index) => {
        const done = index < completed;
        const current = index === completed;
        return (
          <span
            key={index}
            className={cn(
              'h-1.5 rounded-full transition-all duration-500',
              done
                ? 'w-6 bg-gradient-to-r from-teal-300 to-emerald-400'
                : current
                  ? 'w-6 bg-white/70'
                  : 'w-3 bg-white/20',
            )}
          />
        );
      })}
    </div>
  );
}

function TimerPill({ seconds }: { seconds: number }) {
  const danger = seconds <= 15;
  const warning = seconds <= 30;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold tabular-nums backdrop-blur-xl transition-colors',
        danger
          ? 'border-rose-400/40 bg-rose-500/20 text-rose-100'
          : warning
            ? 'border-amber-400/35 bg-amber-500/15 text-amber-100'
            : 'border-white/10 bg-black/40 text-white/80',
      )}
    >
      <Clock className={cn('h-3.5 w-3.5', danger && 'animate-pulse')} />
      {formatDuration(seconds)}
    </span>
  );
}

function RevealCard({
  result,
  mode,
  isLast,
  onNext,
  units,
}: {
  result: RoundResult;
  mode: GameMode;
  isLast: boolean;
  onNext: () => void;
  units: 'km' | 'mi';
}) {
  const tone = scoreTone(result.score);
  const correct = result.countryCorrect;
  const title = result.timedOut ? "Time's up" : tone.label;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
      className="space-y-3"
    >
      <div className="flex items-stretch gap-3">
        <div
          className={cn(
            'flex min-w-[104px] flex-col items-center justify-center rounded-2xl border px-3 py-2 text-center',
            tone.bg,
            tone.border,
          )}
        >
          <AnimatedNumber
            value={result.score}
            duration={1200}
            className={cn('font-display text-[28px] font-semibold leading-none', tone.text)}
          />
          <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.18em] text-white/40">
            points
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {mode === 'streak' ? (
              <Chip tone={correct ? 'teal' : 'rose'}>
                {correct ? <Sparkles className="h-3 w-3" /> : <Flame className="h-3 w-3" />}
                {correct ? 'Correct country' : 'Run over'}
              </Chip>
            ) : (
              <Chip tone={result.score >= 4000 ? 'teal' : result.score >= 2000 ? 'violet' : 'amber'}>
                {title}
              </Chip>
            )}
            <span className="text-xs font-semibold text-white/55">
              {formatDistance(result.distanceKm, units)}
            </span>
          </div>
          <p className="mt-1.5 truncate font-display text-sm font-semibold text-white">
            {result.location.place}
          </p>
          <p className="truncate text-[11px] text-white/45">
            {result.location.region}, {result.location.country}
          </p>
          {mode === 'streak' ? (
            <p className="mt-1 truncate text-[11px] text-white/40">
              You guessed {result.guessedCountry ?? 'nowhere'}
            </p>
          ) : null}
        </div>
      </div>
      <Button variant={isLast ? 'mint' : 'primary'} fullWidth size="md" onClick={onNext}>
        {isLast ? 'See results' : 'Next round'}
        <ArrowRight className="h-4 w-4" />
      </Button>
    </motion.div>
  );
}

export function GameScreen({ mode, onExit, onComplete }: GameScreenProps) {
  const { settings, updateSettings } = useSettings();
  const [quitOpen, setQuitOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const game = useGame({
    mode,
    providerId: settings.provider,
    settings,
    onComplete,
  });
  const modeDef = MODE_BY_ID[mode];
  const ModeIcon = modeDef.icon;
  const provider = game.provider;
  const current = game.current;
  const revealing = game.phase === 'revealing';
  const lastResult = game.lastResult;
  const demo = provider.id === 'demo';
  const roundDisplay = game.results.length + (revealing ? 0 : 1);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && !quitOpen && game.phase === 'playing' && game.guess) {
        game.submit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [game, quitOpen]);

  useEffect(() => {
    if (game.phase === 'error' || game.phase === 'revealing') setExpanded(false);
  }, [game.phase]);

  const scoreLabel = useMemo(() => {
    if (game.setup.rounds) return `${formatScore(game.totalScore)} / ${formatScore(game.setup.rounds * 5000)}`;
    return formatScore(game.totalScore);
  }, [game.setup.rounds, game.totalScore]);

  const toggleSound = () => updateSettings({ sound: !settings.sound });

  const finishEarly = () => {
    setQuitOpen(false);
    game.finish();
  };

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-ink-950 lg:flex-row">
      <main className="relative min-h-0 flex-1 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(124,58,237,0.16),transparent_60%),radial-gradient(ellipse_at_80%_80%,rgba(20,184,166,0.1),transparent_55%)]">
          {current ? (
            <PanoViewport
              key={current.ref.panoId ?? current.ref.imageUrl}
              provider={provider}
              resolved={current}
              constraints={game.setup.constraints}
              onReady={game.handleImageryReady}
              onError={game.handleImageryError}
            />
          ) : null}
        </div>

        {mode === 'nmpz' ? (
          <div
            className="absolute inset-0 z-10 cursor-not-allowed"
            aria-label="Frozen panorama — interaction disabled"
          >
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-rose-300/25 bg-black/55 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-rose-100/80 backdrop-blur-md">
              Frozen view
            </div>
          </div>
        ) : null}

        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-28 bg-gradient-to-b from-black/75 via-black/30 to-transparent" />

        <div className="absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-2 p-3 sm:p-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setQuitOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-black/40 px-2.5 text-xs font-semibold text-white/70 backdrop-blur-xl transition hover:border-white/20 hover:bg-black/60 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Exit</span>
            </button>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/70 backdrop-blur-xl">
              <ModeIcon className="h-3.5 w-3.5 text-violet-300" />
              <span className="hidden sm:inline">{modeDef.title}</span>
            </span>
            <span
              className={cn(
                'hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] backdrop-blur-xl sm:inline-flex',
                demo
                  ? 'border-amber-300/25 bg-amber-500/10 text-amber-100/85'
                  : 'border-teal-300/25 bg-teal-500/10 text-teal-100/85',
              )}
            >
              {demo ? 'Demo 360°' : provider.shortName}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 backdrop-blur-xl sm:flex">
              {modeDef.rounds ? (
                <RoundDots rounds={modeDef.rounds} completed={game.results.length} />
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/60">
                  <Flame className="h-3.5 w-3.5 text-amber-300" />
                  {game.results.length} hopped
                </span>
              )}
              <span className="text-[10px] font-bold tabular-nums text-white/45">
                {modeDef.rounds ? `${Math.min(roundDisplay, modeDef.rounds)}/${modeDef.rounds}` : ''}
              </span>
            </div>
            {game.timeLeft !== null ? <TimerPill seconds={game.timeLeft} /> : null}
            {game.timeLeft === null && game.phase === 'playing' ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/50 backdrop-blur-xl">
                <TimerOff className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Untimed</span>
              </span>
            ) : null}
            <span className="rounded-full border border-violet-300/20 bg-black/40 px-3 py-1.5 text-xs font-bold tabular-nums text-violet-100 backdrop-blur-xl lg:hidden">
              {formatScore(game.totalScore)}
            </span>
            <button
              type="button"
              onClick={toggleSound}
              className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-black/40 text-white/60 backdrop-blur-xl transition hover:border-white/20 hover:text-white"
              aria-label={settings.sound ? 'Mute sound' : 'Unmute sound'}
            >
              {settings.sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-wrap items-end justify-between gap-2 bg-gradient-to-t from-black/80 to-transparent p-3 pt-14 sm:p-4">
          <div className="pointer-events-auto flex max-w-[70%] flex-col gap-1">
            {current ? (
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/[0.08] bg-black/40 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-white/45 backdrop-blur-md">
                {demo ? <Sparkles className="h-3 w-3 text-amber-300" /> : <MapPin className="h-3 w-3 text-teal-300" />}
                {current.attribution ?? provider.attribution}
              </span>
            ) : null}
            <span className="text-[10px] font-medium text-white/40">
              {constraintHint(
                mode,
                demo,
                game.canNavigatePrev || game.canNavigateNext,
              )}
            </span>
          </div>
          {current?.sourceUrl ? (
            <a
              href={current.sourceUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="pointer-events-auto rounded-full border border-white/[0.08] bg-black/40 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-white/40 backdrop-blur-md transition hover:text-white/80"
            >
              Photo source
            </a>
          ) : null}
        </div>

        {game.imageryReady && (game.canNavigatePrev || game.canNavigateNext) ? (
          <div className="absolute inset-x-0 bottom-16 z-30 flex flex-col items-center gap-2 sm:bottom-[4.5rem]">
            <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/10 bg-black/50 p-1.5 backdrop-blur-xl">
              <button
                type="button"
                onClick={() => void game.navigate('prev')}
                disabled={!game.canNavigatePrev || game.navigating}
                aria-label="Move to the previous panorama"
                title="Previous panorama"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.06] text-white/75 transition hover:bg-white/[0.14] disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <span className="inline-flex items-center gap-1 px-1 text-[9px] font-bold uppercase tracking-[0.14em] text-white/45">
                {game.navigating ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
                Move
              </span>
              <button
                type="button"
                onClick={() => void game.navigate('next')}
                disabled={!game.canNavigateNext || game.navigating}
                aria-label="Move to the next panorama"
                title="Next panorama"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.06] text-white/75 transition hover:bg-white/[0.14] disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            {game.navError ? (
              <p className="pointer-events-none max-w-xs rounded-full border border-rose-300/20 bg-rose-500/15 px-2.5 py-1 text-center text-[9px] font-medium leading-relaxed text-rose-100/80">
                {game.navError}
              </p>
            ) : null}
          </div>
        ) : null}

        <AnimatePresence>
          {!game.imageryReady && (game.phase === 'loading' || game.phase === 'playing') ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-4 bg-ink-950/85 backdrop-blur-sm"
            >
              <div className="relative grid h-16 w-16 place-items-center">
                <span className="absolute inset-0 animate-ping rounded-full border border-violet-400/30" />
                <span className="absolute inset-2 rounded-full border border-teal-300/20" />
                <Loader2 className="h-6 w-6 animate-spin text-violet-300" />
              </div>
              <div className="text-center">
                <p className="font-display text-sm font-semibold text-white">{game.loadingNote}</p>
                <p className="mt-1 text-xs text-white/40">
                  {provider.shortName} {demo ? '· bundled panorama' : 'imagery'}
                </p>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <AnimatePresence>
          {game.phase === 'error' ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 flex items-center justify-center bg-ink-950/90 p-4 backdrop-blur-md"
            >
              <div className="glass-strong w-full max-w-md rounded-3xl p-6 text-center">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-rose-400/25 bg-rose-500/10 text-rose-300">
                  <EyeOff className="h-5 w-5" />
                </div>
                <h2 className="mt-4 font-display text-xl font-semibold text-white">
                  Imagery unavailable
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-white/55">
                  {game.error ?? 'Something went wrong while loading this location.'}
                </p>
                <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                  <Button variant="primary" fullWidth onClick={game.retry}>
                    <RotateCcw className="h-4 w-4" />
                    Try again
                  </Button>
                  <Button variant="secondary" fullWidth onClick={onExit}>
                    Back to menu
                  </Button>
                </div>
                {provider.requiresKey ? (
                  <p className="mt-4 text-[11px] leading-relaxed text-white/35">
                    You can switch to the bundled demo panoramas in Settings — they work without a key.
                  </p>
                ) : null}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </main>

      <aside
        className={cn(
          'relative z-30 flex min-h-0 shrink-0 flex-col overflow-hidden border-t border-white/10 bg-ink-900/95 lg:h-full lg:w-[380px] lg:border-l lg:border-t-0 xl:w-[420px]',
          expanded ? 'h-0 border-0' : 'h-[48dvh]',
        )}
      >
        <div className="hidden items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3 lg:flex">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/35">
              {modeDef.rounds ? `Round ${Math.min(roundDisplay, modeDef.rounds)} of ${modeDef.rounds}` : `${game.results.length} hops`}
            </p>
            <p className="mt-0.5 truncate font-display text-sm font-semibold text-white">
              {mode === 'daily' ? 'Daily Challenge' : modeDef.tagline}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {mode === 'practice' && game.results.length > 0 ? (
              <button
                type="button"
                onClick={() => game.finish()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white/50 transition hover:border-white/20 hover:text-white"
              >
                <Flag className="h-3 w-3" />
                Finish
              </button>
            ) : null}
            <div className="text-right">
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/35">Score</p>
              <p className="font-display text-lg font-semibold tabular-nums leading-tight text-white">
                {scoreLabel}
              </p>
            </div>
          </div>
        </div>

        <div className="relative min-h-0 flex-1">
          <GuessMap
            guess={game.guess}
            actual={revealing && lastResult ? lastResult.location : null}
            revealed={revealing}
            interactive={game.phase === 'playing'}
            expanded={expanded}
            onToggleExpand={() => setExpanded((value) => !value)}
            onGuess={game.setGuess}
            className={cn(
              'h-full w-full',
              expanded &&
                'fixed inset-0 z-[90] h-dvh w-screen rounded-none border-0 shadow-none',
            )}
          />
          {expanded ? (
            <div className="pointer-events-none fixed inset-x-0 top-0 z-[460] flex justify-center p-3">
              <span className="rounded-full border border-white/10 bg-black/60 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/65 backdrop-blur-md">
                Fullscreen map · tap to place your pin
              </span>
            </div>
          ) : null}
        </div>

        <div className="shrink-0 border-t border-white/[0.07] bg-ink-950/85 p-3 sm:p-4">
          {revealing && lastResult ? (
            <RevealCard
              result={lastResult}
              mode={mode}
              isLast={
                game.setup.mode === 'streak'
                  ? lastResult.countryCorrect === false
                  : game.isLastRound
              }
              onNext={game.next}
              units={settings.units}
            />
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-3 text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-medium text-white/45">
                  {game.guess ? (
                    <>
                      <MapPin className="h-3.5 w-3.5 text-teal-300" />
                      Pin placed — drag it to adjust
                    </>
                  ) : (
                    <>
                      <Footprints className="h-3.5 w-3.5 text-violet-300" />
                      Tap the map to place your pin
                    </>
                  )}
                </span>
                <span className="hidden text-white/30 sm:inline">Enter ↵</span>
              </div>
              <Button
                variant="mint"
                fullWidth
                size="md"
                disabled={!game.guess || game.phase !== 'playing'}
                onClick={() => game.submit()}
              >
                Confirm guess
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </aside>

      <Modal
        open={quitOpen}
        onClose={() => setQuitOpen(false)}
        title="Leave this game?"
        description={
          game.results.length > 0
            ? 'Your current run will be discarded unless you finish it from the results screen.'
            : 'The round you are on will be lost.'
        }
        footer={
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="secondary" fullWidth onClick={() => setQuitOpen(false)}>
              Keep playing
            </Button>
            {mode === 'practice' && game.results.length > 0 ? (
              <Button variant="primary" fullWidth onClick={finishEarly}>
                <Flag className="h-4 w-4" />
                Finish run
              </Button>
            ) : (
              <Button variant="danger" fullWidth onClick={onExit}>
                Leave game
              </Button>
            )}
          </div>
        }
      >
        <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3">
          <span className={cn('grid h-10 w-10 place-items-center rounded-xl', modeDef.iconBg)}>
            <ModeIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-white">{modeDef.title}</p>
            <p className="text-xs text-white/45">
              {game.results.length} {game.results.length === 1 ? 'round' : 'rounds'} completed ·{' '}
              {formatScore(game.totalScore)} pts
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
