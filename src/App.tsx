import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { SettingsProvider } from './context/SettingsContext';
import { ProgressProvider, useProgress } from './context/ProgressContext';
import { ToastProvider } from './context/ToastContext';
import { AmbientBackground } from './components/layout/AmbientBackground';
import { MenuScreen } from './components/screens/MenuScreen';
import { isLiteMode } from './lib/performance';
import type { NavTarget } from './components/layout/TopBar';
import type { AchievementDefinition, GameMode, GameSession } from './types';

// Heavy screens (Leaflet, charts, settings) are split out of the first load so
// phones only parse the menu bundle before they can interact.
const GameScreen = lazy(() =>
  import('./components/game/GameScreen').then((module) => ({ default: module.GameScreen })),
);
const ResultsScreen = lazy(() =>
  import('./components/screens/ResultsScreen').then((module) => ({
    default: module.ResultsScreen,
  })),
);
const StatsScreen = lazy(() =>
  import('./components/screens/StatsScreen').then((module) => ({ default: module.StatsScreen })),
);
const AchievementsScreen = lazy(() =>
  import('./components/screens/AchievementsScreen').then((module) => ({
    default: module.AchievementsScreen,
  })),
);
const SettingsScreen = lazy(() =>
  import('./components/screens/SettingsScreen').then((module) => ({
    default: module.SettingsScreen,
  })),
);

function ScreenFallback() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <div className="flex flex-col items-center gap-3 text-white/40">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-violet-400/25 border-t-violet-300" />
        <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Loading WORLDHOP</span>
      </div>
    </div>
  );
}

type Screen =
  | { name: 'menu' }
  | { name: 'game'; mode: GameMode; runId: number }
  | { name: 'results'; session: GameSession; unlocked: AchievementDefinition[] }
  | { name: 'stats' }
  | { name: 'achievements' }
  | { name: 'settings' };

const NAV_SCREEN: Record<NavTarget, Screen> = {
  play: { name: 'menu' },
  stats: { name: 'stats' },
  achievements: { name: 'achievements' },
  settings: { name: 'settings' },
};

function AppContent() {
  const { recordGame } = useProgress();
  const [screen, setScreen] = useState<Screen>({ name: 'menu' });
  const [runId, setRunId] = useState(0);

  const navigate = useCallback((target: NavTarget) => {
    setScreen(NAV_SCREEN[target]);
  }, []);

  const startGame = useCallback((mode: GameMode) => {
    setRunId((current) => current + 1);
    setScreen((current) => ({
      name: 'game',
      mode,
      runId: (current.name === 'game' ? current.runId : 0) + 1,
    }));
  }, []);

  const handleComplete = useCallback(
    (session: GameSession) => {
      const unlocked = recordGame(session);
      setScreen({ name: 'results', session, unlocked });
    },
    [recordGame],
  );

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [screen.name]);

  return (
    <>
      <AmbientBackground />
      <div className="relative z-10">
        <Suspense fallback={<ScreenFallback />}>
          {screen.name === 'menu' ? (
            <MenuScreen onStart={startGame} onNavigate={navigate} />
          ) : null}

          {screen.name === 'game' ? (
            <GameScreen
              key={`${screen.mode}-${screen.runId}-${runId}`}
              mode={screen.mode}
              onExit={() => setScreen({ name: 'menu' })}
              onComplete={handleComplete}
            />
          ) : null}

          {screen.name === 'results' ? (
            <ResultsScreen
              session={screen.session}
              unlocked={screen.unlocked}
              onReplay={() => startGame(screen.session.mode)}
              onMenu={() => setScreen({ name: 'menu' })}
              onAchievements={() => setScreen({ name: 'achievements' })}
            />
          ) : null}

          {screen.name === 'stats' ? (
            <StatsScreen onNavigate={navigate} onPlay={startGame} />
          ) : null}

          {screen.name === 'achievements' ? (
            <AchievementsScreen onNavigate={navigate} onPlay={startGame} />
          ) : null}

          {screen.name === 'settings' ? <SettingsScreen onNavigate={navigate} /> : null}
        </Suspense>
      </div>
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion={isLiteMode() ? 'always' : 'never'}>
      <SettingsProvider>
        <ProgressProvider>
          <ToastProvider>
            <AppContent />
          </ToastProvider>
        </ProgressProvider>
      </SettingsProvider>
    </MotionConfig>
  );
}
