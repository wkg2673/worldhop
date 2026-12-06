import { useState } from 'react';
import { BarChart3, ChevronLeft, Settings as SettingsIcon, Trophy, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'framer-motion';
import { Logo } from '../ui/Logo';
import { useSettings } from '../../context/SettingsContext';
import { getProvider } from '../../providers';
import { sound } from '../../lib/audio';
import { cn } from '../../lib/utils';

export type NavTarget = 'play' | 'stats' | 'achievements' | 'settings';

const NAV = [
  { id: 'play' as const, label: 'Play', icon: null },
  { id: 'stats' as const, label: 'Stats', icon: BarChart3 },
  { id: 'achievements' as const, label: 'Achievements', icon: Trophy },
];

interface TopBarProps {
  active: NavTarget;
  onNavigate: (target: NavTarget) => void;
  backToMenu?: boolean;
  minimal?: boolean;
}

export function TopBar({ active, onNavigate, backToMenu = false, minimal = false }: TopBarProps) {
  const { settings, updateSettings } = useSettings();
  const provider = getProvider(settings.provider);
  const [hoverSound, setHoverSound] = useState(false);

  const toggleSound = () => {
    const next = !settings.sound;
    updateSettings({ sound: next });
    if (next) {
      sound.configure(true, settings.volume);
      sound.play('click');
    }
  };

  return (
    <header className="safe-top relative z-20 px-4 pb-3 pt-3 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {backToMenu ? (
            <button
              type="button"
              onClick={() => onNavigate('play')}
              className="group inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-2.5 py-2 text-xs font-medium text-white/55 transition hover:border-white/15 hover:bg-white/[0.07] hover:text-white"
            >
              <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              <span className="hidden sm:inline">Menu</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('play')}
              className="rounded-xl focus-visible:outline-offset-4"
              aria-label="WORLDHOP home"
            >
              <Logo />
            </button>
          )}
        </div>

        {!minimal ? (
          <nav className="hidden items-center gap-1 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-1 backdrop-blur-xl md:flex">
            {NAV.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  onMouseEnter={() => {
                    if (!hoverSound) {
                      setHoverSound(true);
                      window.setTimeout(() => setHoverSound(false), 400);
                    }
                  }}
                  className={cn(
                    'relative inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors',
                    isActive ? 'text-white' : 'text-white/45 hover:text-white/80',
                  )}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="topbar-active"
                      className="absolute inset-0 rounded-xl border border-white/10 bg-white/[0.08]"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  ) : null}
                  {Icon ? <Icon className="relative h-3.5 w-3.5" /> : null}
                  <span className="relative">{item.label}</span>
                </button>
              );
            })}
          </nav>
        ) : null}

        <div className="flex items-center gap-1.5">
          <div className="mr-1 hidden items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-1.5 sm:flex">
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                provider.id === 'demo' ? 'bg-amber-300' : 'bg-teal-300',
              )}
            />
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
              {provider.id === 'demo' ? 'Demo imagery' : provider.shortName}
            </span>
          </div>
          <button
            type="button"
            onClick={toggleSound}
            className="grid h-9 w-9 place-items-center rounded-xl border border-white/[0.07] bg-white/[0.03] text-white/45 transition hover:border-white/15 hover:bg-white/[0.07] hover:text-white"
            aria-label={settings.sound ? 'Mute sound' : 'Unmute sound'}
            title={settings.sound ? 'Mute sound' : 'Unmute sound'}
          >
            {settings.sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className={cn(
              'grid h-9 w-9 place-items-center rounded-xl border transition',
              active === 'settings'
                ? 'border-violet-400/30 bg-violet-500/15 text-violet-200'
                : 'border-white/[0.07] bg-white/[0.03] text-white/45 hover:border-white/15 hover:bg-white/[0.07] hover:text-white',
            )}
            aria-label="Settings"
            title="Settings"
          >
            <SettingsIcon className="h-4 w-4" />
          </button>
          {!minimal ? (
            <button
              type="button"
              onClick={() => onNavigate('achievements')}
              className="grid h-9 w-9 place-items-center rounded-xl border border-white/[0.07] bg-white/[0.03] text-white/45 transition hover:border-white/15 hover:bg-white/[0.07] hover:text-white md:hidden"
              aria-label="Achievements"
            >
              <Trophy className="h-4 w-4" />
            </button>
          ) : null}
          {!minimal ? (
            <button
              type="button"
              onClick={() => onNavigate('stats')}
              className="grid h-9 w-9 place-items-center rounded-xl border border-white/[0.07] bg-white/[0.03] text-white/45 transition hover:border-white/15 hover:bg-white/[0.07] hover:text-white md:hidden"
              aria-label="Stats"
            >
              <BarChart3 className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
