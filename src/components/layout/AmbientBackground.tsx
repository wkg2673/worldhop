import { sound } from '../../lib/audio';

/**
 * Static ambient background. Keeping every decorative layer flat means the
 * compositor has nothing to re-blur or animate while the player is thinking.
 */
export function AmbientBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-ink-950/45" />
      <div className="absolute inset-0 grid-fade opacity-40" />
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink-950 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-ink-950 to-transparent" />
    </div>
  );
}

export function useClickSound() {
  return (name: Parameters<typeof sound.play>[0] = 'click') => sound.play(name);
}
