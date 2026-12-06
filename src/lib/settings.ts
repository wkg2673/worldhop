import type { Settings } from '../types';
import { defaultProviderId, isProviderConfigured, isProviderId } from '../providers';
import { readStorage, SETTINGS_STORAGE_KEY } from './storage';

export const DEFAULT_SETTINGS: Settings = {
  provider: defaultProviderId(),
  sound: true,
  volume: 0.55,
  timer: true,
  timerSeconds: 120,
  units: 'km',
  animations: true,
};

export function loadSettings(): Settings {
  const stored = readStorage<Partial<Settings> | null>(SETTINGS_STORAGE_KEY, null);
  if (!stored || typeof stored !== 'object') return DEFAULT_SETTINGS;

  const provider =
    typeof stored.provider === 'string' &&
    isProviderId(stored.provider) &&
    isProviderConfigured(stored.provider)
      ? stored.provider
      : DEFAULT_SETTINGS.provider;

  return {
    provider,
    sound: typeof stored.sound === 'boolean' ? stored.sound : DEFAULT_SETTINGS.sound,
    volume:
      typeof stored.volume === 'number' && stored.volume >= 0 && stored.volume <= 1
        ? stored.volume
        : DEFAULT_SETTINGS.volume,
    timer: typeof stored.timer === 'boolean' ? stored.timer : DEFAULT_SETTINGS.timer,
    timerSeconds:
      typeof stored.timerSeconds === 'number' &&
      [60, 90, 120, 180, 300].includes(stored.timerSeconds)
        ? stored.timerSeconds
        : DEFAULT_SETTINGS.timerSeconds,
    units: stored.units === 'mi' ? 'mi' : 'km',
    animations:
      typeof stored.animations === 'boolean'
        ? stored.animations
        : DEFAULT_SETTINGS.animations,
  };
}

export const TIMER_OPTIONS = [
  { value: 60, label: '1 min' },
  { value: 90, label: '1:30' },
  { value: 120, label: '2 min' },
  { value: 180, label: '3 min' },
  { value: 300, label: '5 min' },
];
