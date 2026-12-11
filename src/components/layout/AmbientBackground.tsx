import { motion } from 'framer-motion';
import { sound } from '../../lib/audio';
import { isLiteMode } from '../../lib/performance';
import { useSettings } from '../../context/SettingsContext';

export function AmbientBackground() {
  const { settings } = useSettings();
  const lite = isLiteMode();

  // Low-power mode: static gradient and grid only. No 70px blurs, no infinite
  // transforms, nothing that forces the compositor to keep working while idle.
  if (lite) {
    return (
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-ink-950/45" />
        <div className="absolute inset-0 grid-fade opacity-40" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink-950 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-ink-950 to-transparent" />
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-ink-950" />
      <div className="absolute inset-0 grid-fade opacity-70" />
      <motion.div
        className="orb -left-40 top-[-12rem] h-[34rem] w-[34rem] bg-violet-600/35"
        animate={
          settings.animations
            ? { x: [0, 60, -20, 0], y: [0, 40, 10, 0], scale: [1, 1.08, 0.98, 1] }
            : undefined
        }
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="orb right-[-12rem] top-24 h-[30rem] w-[30rem] bg-teal-500/20"
        animate={
          settings.animations
            ? { x: [0, -50, 20, 0], y: [0, 50, -20, 0], scale: [1, 0.95, 1.06, 1] }
            : undefined
        }
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="orb bottom-[-16rem] left-1/3 h-[32rem] w-[32rem] bg-fuchsia-600/15"
        animate={
          settings.animations
            ? { x: [0, 40, -30, 0], y: [0, -30, 20, 0] }
            : undefined
        }
        transition={{ duration: 34, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink-950 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-ink-950 to-transparent" />
      <div className="noise absolute inset-0" />
    </div>
  );
}

export function useClickSound() {
  return (name: Parameters<typeof sound.play>[0] = 'click') => sound.play(name);
}
