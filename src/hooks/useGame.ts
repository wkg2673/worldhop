import { useCallback, useEffect, useRef, useState } from 'react';
import { MODE_BY_ID } from '../data/modes';
import { sound } from '../lib/audio';
import { haversineKm, scoreForDistance } from '../lib/geo';
import { buildGameSetup, finalizeSession } from '../lib/game';
import { shuffle } from '../lib/seeded';
import { getProvider, ImageryError } from '../providers';
import type {
  GameMode,
  GameSetup,
  Guess,
  Location,
  MoveDirection,
  ProviderId,
  ResolvedLocation,
  RoundResult,
  Settings,
} from '../types';

export type GamePhase = 'loading' | 'playing' | 'revealing' | 'error';

interface UseGameArgs {
  mode: GameMode;
  providerId: ProviderId;
  settings: Settings;
  onComplete: (session: ReturnType<typeof finalizeSession>) => void;
}

export function useGame({ mode, providerId, settings, onComplete }: UseGameArgs) {
  const [setup] = useState<GameSetup>(() => buildGameSetup(mode, providerId, settings));
  const provider = getProvider(setup.providerId);

  // Warm the detailed border data while the first panorama loads so the first
  // streak guess never waits on a network request.
  useEffect(() => {
    if (setup.mode !== 'streak') return;
    void import('../lib/countryLookup');
  }, [setup.mode]);
  const [phase, setPhase] = useState<GamePhase>('loading');
  const [current, setCurrent] = useState<ResolvedLocation | null>(null);
  const [guess, setGuessState] = useState<Guess | null>(null);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [imageryReady, setImageryReady] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(setup.timePerRound);
  const [error, setError] = useState<string | null>(null);
  const [loadingNote, setLoadingNote] = useState('Finding a location…');
  const [navigating, setNavigating] = useState(false);
  const [navError, setNavError] = useState<string | null>(null);

  const queueRef = useRef<Location[]>(setup.queue);
  const queueIndexRef = useRef(0);
  const loadIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const navAbortRef = useRef<AbortController | null>(null);
  const navIdRef = useRef(0);
  const currentRef = useRef<ResolvedLocation | null>(null);
  const timerStartedRef = useRef(false);
  const guessRef = useRef<Guess | null>(null);
  const resultsRef = useRef<RoundResult[]>([]);
  const roundStartRef = useRef<number>(0);
  const deadlineRef = useRef<number | null>(null);
  const lastTickRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(Date.now());
  const finishedRef = useRef(false);
  const submittingRef = useRef(false);
  const phaseRef = useRef<GamePhase>('loading');
  phaseRef.current = phase;
  currentRef.current = current;

  const setGuess = useCallback((next: Guess | null) => {
    if (phaseRef.current !== 'playing') return;
    if (next) sound.play('place');
    guessRef.current = next;
    setGuessState(next);
  }, []);

  const takeNextLocation = useCallback(() => {
    if (queueIndexRef.current >= queueRef.current.length) {
      queueRef.current = shuffle(provider.getLocations());
      queueIndexRef.current = 0;
    }
    const location = queueRef.current[queueIndexRef.current];
    queueIndexRef.current += 1;
    return location;
  }, [provider]);

  const loadRound = useCallback(async () => {
    const loadId = loadIdRef.current + 1;
    loadIdRef.current = loadId;
    abortRef.current?.abort();
    navIdRef.current += 1;
    navAbortRef.current?.abort();
    navAbortRef.current = null;
    timerStartedRef.current = false;
    setNavigating(false);
    setNavError(null);
    const controller = new AbortController();
    abortRef.current = controller;

    setPhase('loading');
    setImageryReady(false);
    setGuessState(null);
    guessRef.current = null;
    setCurrent(null);
    setError(null);
    setTimeLeft(setup.timePerRound);
    deadlineRef.current = null;
    setLoadingNote(provider.configured ? 'Finding a location…' : 'Checking imagery setup…');

    let attempts = 0;
    while (attempts < 14) {
      if (loadId !== loadIdRef.current || controller.signal.aborted) return;
      const location = takeNextLocation();
      attempts += 1;
      try {
        const resolved = await provider.resolve(location, controller.signal);
        if (loadId !== loadIdRef.current || controller.signal.aborted) return;
        setCurrent(resolved);
        setPhase('playing');
        return;
      } catch (caught) {
        if (controller.signal.aborted) return;
        const imageryError = caught instanceof ImageryError ? caught : null;
        if (imageryError?.code === 'not_configured') {
          setError(imageryError.message);
          setPhase('error');
          return;
        }
        setLoadingNote(
          attempts === 1
            ? 'That spot had no usable imagery. Trying another…'
            : `Still searching… (${attempts})`,
        );
        if (import.meta.env.DEV) {
          console.warn('[WORLDHOP] imagery lookup failed', caught);
        }
      }
    }

    if (loadId === loadIdRef.current) {
      setError(
        `No ${provider.shortName} imagery could be found after several tries. Try again, or switch to demo panoramas in Settings.`,
      );
      setPhase('error');
    }
  }, [provider, setup.timePerRound, takeNextLocation]);

  useEffect(() => {
    void loadRound();
    return () => {
      loadIdRef.current += 1;
      abortRef.current?.abort();
      navAbortRef.current?.abort();
    };
    // Only on mount: each subsequent round is explicitly triggered.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleImageryReady = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    setImageryReady(true);
    // Navigation swaps the panorama without restarting the round clock.
    if (timerStartedRef.current) return;
    timerStartedRef.current = true;
    const now = Date.now();
    roundStartRef.current = now;
    lastTickRef.current = null;
    if (setup.timePerRound) {
      deadlineRef.current = now + setup.timePerRound * 1000;
      setTimeLeft(setup.timePerRound);
    } else {
      deadlineRef.current = null;
      setTimeLeft(null);
    }
  }, [setup.timePerRound]);

  const handleImageryError = useCallback((message: string) => {
    setError(message);
    setPhase('error');
  }, []);

  const navigate = useCallback(
    async (direction: MoveDirection) => {
      if (!provider.navigate || !setup.constraints.allowMove) return;
      if (phaseRef.current !== 'playing') return;
      const active = currentRef.current;
      if (!active) return;
      const link = direction === 'next' ? active.ref.next : active.ref.prev;
      if (!link) return;

      const navId = navIdRef.current + 1;
      navIdRef.current = navId;
      navAbortRef.current?.abort();
      const controller = new AbortController();
      navAbortRef.current = controller;

      setNavigating(true);
      setNavError(null);
      setImageryReady(false);
      setLoadingNote('Moving along the street…');

      try {
        const next = await provider.navigate(active, direction, controller.signal);
        if (controller.signal.aborted || navId !== navIdRef.current) return;
        if (!next) {
          setImageryReady(true);
          return;
        }
        setCurrent(next);
      } catch (caught) {
        if (controller.signal.aborted || navId !== navIdRef.current) return;
        if (import.meta.env.DEV) {
          console.warn('[WORLDHOP] panorama navigation failed', caught);
        }
        setNavError(
          caught instanceof Error
            ? caught.message
            : 'Could not move to the next panorama.',
        );
        setImageryReady(true);
      } finally {
        if (navId === navIdRef.current) setNavigating(false);
      }
    },
    [provider, setup.constraints.allowMove],
  );

  const submit = useCallback(
    async (timedOut = false) => {
      if (phaseRef.current !== 'playing' || !current || submittingRef.current) return;
      submittingRef.current = true;
      const placed = guessRef.current;
      const distanceKm = placed
        ? haversineKm({ lat: current.location.lat, lng: current.location.lng }, placed)
        : null;
      const score = distanceKm === null ? 0 : scoreForDistance(distanceKm);

      // Country lookup needs detailed borders, so it is fetched on demand and
      // only for streak games. Other modes never pay for it.
      const guessedCountry =
        placed && setup.mode === 'streak'
          ? (await import('../lib/countryLookup')).countryAt(placed.lat, placed.lng)
          : null;
      const countryCorrect =
        setup.mode === 'streak'
          ? Boolean(
              guessedCountry &&
                guessedCountry.code.toUpperCase() ===
                  current.location.countryCode.toUpperCase(),
            )
          : undefined;

      const result: RoundResult = {
        round: resultsRef.current.length + 1,
        location: current.location,
        guess: placed,
        distanceKm,
        score,
        timeMs: roundStartRef.current ? Date.now() - roundStartRef.current : 0,
        timedOut,
        countryCorrect,
        guessedCountry: guessedCountry?.name ?? null,
      };

      const nextResults = [...resultsRef.current, result];
      resultsRef.current = nextResults;
      setResults(nextResults);
      deadlineRef.current = null;
      setTimeLeft(null);
      setImageryReady(false);
      setPhase('revealing');

      if (setup.mode === 'streak') {
        sound.play(countryCorrect ? 'correct' : 'wrong');
      } else {
        sound.play('reveal');
      }
      submittingRef.current = false;
    },
    [current, setup.mode],
  );

  const submitRef = useRef(submit);
  submitRef.current = submit;

  useEffect(() => {
    if (phase !== 'playing' || !imageryReady || !setup.timePerRound) return;
    const tick = () => {
      const deadline = deadlineRef.current;
      if (!deadline) return;
      const remaining = Math.max(0, (deadline - Date.now()) / 1000);
      const rounded = Math.ceil(remaining);
      setTimeLeft(rounded);
      if (rounded <= 5 && rounded > 0 && lastTickRef.current !== rounded) {
        lastTickRef.current = rounded;
        sound.play('tick');
      }
      if (remaining <= 0) {
        void submitRef.current(true);
      }
    };
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [phase, imageryReady, setup.timePerRound]);

  const finish = useCallback(() => {
    if (finishedRef.current || resultsRef.current.length === 0) return false;
    finishedRef.current = true;
    sound.play('finish');
    onComplete(finalizeSession(setup, resultsRef.current, startedAtRef.current));
    return true;
  }, [onComplete, setup]);

  const next = useCallback(() => {
    if (phaseRef.current !== 'revealing') return;
    const completed = resultsRef.current;
    if (setup.mode === 'streak' && completed.some((result) => result.countryCorrect === false)) {
      finish();
      return;
    }
    if (setup.rounds !== null && completed.length >= setup.rounds) {
      finish();
      return;
    }
    void loadRound();
  }, [finish, loadRound, setup.mode, setup.rounds]);

  const retry = useCallback(() => {
    void loadRound();
  }, [loadRound]);

  const roundNumber = Math.min(
    setup.rounds ?? Number.POSITIVE_INFINITY,
    results.length + (phase === 'revealing' ? 0 : 1),
  );
  const totalScore = results.reduce((sum, result) => sum + result.score, 0);
  const lastResult = results.length ? results[results.length - 1] : null;
  const isLastRound =
    setup.rounds !== null ? results.length >= setup.rounds : false;
  const correctStreak = results.filter((result) => result.countryCorrect).length;
  const canNavigatePrev =
    setup.constraints.allowMove && Boolean(current?.ref.prev);
  const canNavigateNext =
    setup.constraints.allowMove && Boolean(current?.ref.next);

  return {
    setup,
    provider,
    phase,
    current,
    guess,
    results,
    lastResult,
    totalScore,
    roundNumber,
    timeLeft,
    imageryReady,
    error,
    loadingNote,
    isLastRound,
    correctStreak,
    navigating,
    navError,
    canNavigatePrev,
    canNavigateNext,
    setGuess,
    submit,
    next,
    retry,
    finish,
    navigate,
    handleImageryReady,
    handleImageryError,
    modeLabel: MODE_BY_ID[setup.mode].title,
  };
}
