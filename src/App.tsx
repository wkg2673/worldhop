import { useCallback, useEffect, useState } from 'react';
import { SettingsProvider } from './context/SettingsContext';
import { ProgressProvider, useProgress } from './context/ProgressContext';
import { ToastProvider } from './context/ToastContext';
import { AmbientBackground } from './components/layout/AmbientBackground';
import { MenuScreen } from './components/screens/MenuScreen';
import { GameScreen } from './components/game/GameScreen';
import { ResultsScreen } from './components/screens/ResultsScreen';
import { StatsScreen } from './components/screens/StatsScreen';
import { AchievementsScreen } from './components/screens/AchievementsScreen';
import { SettingsScreen } from './components/screens/SettingsScreen';
import type { NavTarget } from './components/layout/TopBar';
import type { AchievementDefinition, GameMode, GameSession } from './types';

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
      </div>
    </>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <ProgressProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </ProgressProvider>
    </SettingsProvider>
  );
}
