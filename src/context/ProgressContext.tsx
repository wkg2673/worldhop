import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  EMPTY_PROGRESS,
  normalizeProgress,
  PROGRESS_STORAGE_KEY,
  recordSession,
} from '../lib/progress';
import { readStorage, removeStorage, writeStorage } from '../lib/storage';
import type { AchievementDefinition, GameSession, ProgressData } from '../types';

interface ProgressContextValue {
  progress: ProgressData;
  recordGame: (session: GameSession) => AchievementDefinition[];
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<ProgressData>(() =>
    normalizeProgress(readStorage<unknown>(PROGRESS_STORAGE_KEY, EMPTY_PROGRESS)),
  );
  const progressRef = useRef(progress);
  progressRef.current = progress;

  useEffect(() => {
    writeStorage(PROGRESS_STORAGE_KEY, progress);
  }, [progress]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== PROGRESS_STORAGE_KEY || !event.newValue) return;
      try {
        const next = normalizeProgress(JSON.parse(event.newValue));
        progressRef.current = next;
        setProgress(next);
      } catch {
        // Ignore malformed updates from other tabs.
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const recordGame = useCallback((session: GameSession) => {
    const result = recordSession(progressRef.current, session);
    if (result.progress !== progressRef.current) {
      progressRef.current = result.progress;
      setProgress(result.progress);
    }
    return result.unlocked;
  }, []);

  const resetProgress = useCallback(() => {
    progressRef.current = EMPTY_PROGRESS;
    setProgress(EMPTY_PROGRESS);
    removeStorage(PROGRESS_STORAGE_KEY);
  }, []);

  const value = useMemo(
    () => ({ progress, recordGame, resetProgress }),
    [progress, recordGame, resetProgress],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgress must be used inside ProgressProvider');
  return context;
}
