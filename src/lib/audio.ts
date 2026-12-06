export type SoundName =
  | 'click'
  | 'place'
  | 'reveal'
  | 'correct'
  | 'wrong'
  | 'finish'
  | 'tick';

interface Note {
  frequency: number;
  start: number;
  duration: number;
  type: OscillatorType;
  gain: number;
  slideTo?: number;
}

const SOUNDS: Record<SoundName, Note[]> = {
  click: [
    { frequency: 520, start: 0, duration: 0.045, type: 'sine', gain: 0.035, slideTo: 420 },
  ],
  place: [
    { frequency: 340, start: 0, duration: 0.1, type: 'sine', gain: 0.06, slideTo: 620 },
    { frequency: 660, start: 0.06, duration: 0.08, type: 'triangle', gain: 0.035 },
  ],
  reveal: [
    { frequency: 392, start: 0, duration: 0.14, type: 'sine', gain: 0.05 },
    { frequency: 587.33, start: 0.1, duration: 0.2, type: 'sine', gain: 0.04 },
  ],
  correct: [
    { frequency: 523.25, start: 0, duration: 0.12, type: 'triangle', gain: 0.045 },
    { frequency: 659.25, start: 0.09, duration: 0.12, type: 'triangle', gain: 0.045 },
    { frequency: 783.99, start: 0.18, duration: 0.22, type: 'triangle', gain: 0.04 },
  ],
  wrong: [
    { frequency: 196, start: 0, duration: 0.2, type: 'sawtooth', gain: 0.03, slideTo: 120 },
    { frequency: 147, start: 0.12, duration: 0.24, type: 'triangle', gain: 0.035 },
  ],
  finish: [
    { frequency: 523.25, start: 0, duration: 0.14, type: 'triangle', gain: 0.05 },
    { frequency: 659.25, start: 0.11, duration: 0.14, type: 'triangle', gain: 0.05 },
    { frequency: 783.99, start: 0.22, duration: 0.14, type: 'triangle', gain: 0.05 },
    { frequency: 1046.5, start: 0.33, duration: 0.32, type: 'sine', gain: 0.055 },
  ],
  tick: [
    { frequency: 880, start: 0, duration: 0.035, type: 'square', gain: 0.018 },
  ],
};

class SoundEngine {
  private context: AudioContext | null = null;
  private enabled = true;
  private volume = 0.55;

  configure(enabled: boolean, volume: number): void {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.context) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      try {
        this.context = new Ctor();
      } catch {
        return null;
      }
    }
    if (this.context.state === 'suspended') {
      void this.context.resume().catch(() => undefined);
    }
    return this.context;
  }

  play(name: SoundName): void {
    if (!this.enabled || this.volume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const master = Math.max(0.0001, this.volume);

    for (const note of SOUNDS[name]) {
      try {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.type = note.type;
        oscillator.frequency.setValueAtTime(
          Math.max(20, note.frequency),
          now + note.start,
        );
        if (note.slideTo) {
          oscillator.frequency.exponentialRampToValueAtTime(
            Math.max(20, note.slideTo),
            now + note.start + note.duration,
          );
        }
        const peak = Math.max(0.0002, note.gain * master * 3);
        gain.gain.setValueAtTime(0.0001, now + note.start);
        gain.gain.exponentialRampToValueAtTime(peak, now + note.start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + note.start + note.duration);
        oscillator.connect(gain);
        gain.connect(ctx.destination);
        oscillator.start(now + note.start);
        oscillator.stop(now + note.start + note.duration + 0.03);
      } catch {
        // Audio is a progressive enhancement; never let it break gameplay.
      }
    }
  }
}

export const sound = new SoundEngine();
