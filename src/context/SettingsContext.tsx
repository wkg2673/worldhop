import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { sound } from '../lib/audio';
import { DEFAULT_SETTINGS, loadSettings } from '../lib/settings';
import { SETTINGS_STORAGE_KEY, writeStorage } from '../lib/storage';
import type { Settings } from '../types';
import { defaultProviderId, getProvider } from '../providers';

interface SettingsContextValue {
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
  resetSettings: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => loadSettings());

  useEffect(() => {
    if (!getProvider(settings.provider).configured) {
      setSettings((current) => ({ ...current, provider: defaultProviderId() }));
    }
  }, [settings.provider]);

  useEffect(() => {
    writeStorage(SETTINGS_STORAGE_KEY, settings);
    sound.configure(settings.sound, settings.volume);
    document.documentElement.classList.toggle('no-motion', !settings.animations);
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((current) => ({ ...current, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings({ ...DEFAULT_SETTINGS });
  }, []);

  const value = useMemo(
    () => ({ settings, updateSettings, resetSettings }),
    [settings, updateSettings, resetSettings],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used inside SettingsProvider');
  return context;
}
