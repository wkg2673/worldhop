import { useState, type CSSProperties, type ReactNode } from 'react';
import {
  Camera,
  Check,
  ExternalLink,
  FlaskConical,
  Globe2,
  Info,
  KeyRound,
  Map,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Timer,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { useProgress } from '../../context/ProgressContext';
import { useToast } from '../../context/ToastContext';
import { PROVIDER_LIST, getProvider } from '../../providers';
import { DEMO_LOCATIONS } from '../../data/demoLocations';
import { TIMER_OPTIONS } from '../../lib/settings';
import { sound } from '../../lib/audio';
import { cn, formatInt } from '../../lib/utils';
import type { ProviderId } from '../../types';
import { TopBar, type NavTarget } from '../layout/TopBar';
import { Button } from '../ui/Button';
import { Chip } from '../ui/Chip';
import { GitHubCredit } from '../ui/GitHubCredit';
import { Modal } from '../ui/Modal';
import { Segmented } from '../ui/Segmented';
import { Toggle } from '../ui/Toggle';

interface SettingsScreenProps {
  onNavigate: (target: NavTarget) => void;
}

const PROVIDER_ICON = {
  demo: FlaskConical,
  panoramax: Camera,
  kartaview: Map,
  mapillary: Globe2,
};

function SectionHeading({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Timer;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-violet-300">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <h2 className="font-display text-base font-semibold text-white">{title}</h2>
        <p className="mt-0.5 text-xs leading-relaxed text-white/40">{description}</p>
      </div>
    </div>
  );
}

function SettingRow({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-t border-white/[0.06] py-3.5 first:border-0 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="text-sm font-medium text-white/85">{title}</p>
        {description ? <p className="mt-0.5 text-[11px] leading-relaxed text-white/35">{description}</p> : null}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export function SettingsScreen({ onNavigate }: SettingsScreenProps) {
  const { settings, updateSettings, resetSettings } = useSettings();
  const { progress, resetProgress } = useProgress();
  const { toast } = useToast();
  const [resetOpen, setResetOpen] = useState(false);

  const selectProvider = (id: ProviderId) => {
    const provider = PROVIDER_LIST.find((item) => item.id === id);
    if (!provider) return;
    if (provider.requiresKey && !provider.configured) {
      toast({
        title: `${provider.name} needs a key`,
        description: `Add ${provider.envKey} to your environment and rebuild.`,
        tone: 'error',
      });
      return;
    }
    updateSettings({ provider: id });
  };

  const handleResetProgress = () => {
    resetProgress();
    setResetOpen(false);
    toast({
      title: 'Progress reset',
      description: 'Your games, achievements and records have been cleared.',
      tone: 'success',
    });
  };

  const rangeStyle = {
    '--range-progress': `${settings.volume * 100}%`,
  } as CSSProperties;

  return (
    <div className="relative min-h-dvh pb-16">
      <TopBar active="settings" onNavigate={onNavigate} />

      <main className="relative z-10 mx-auto max-w-4xl px-4 pt-4 sm:px-6 lg:px-8">
        <div>
          <Chip tone="violet">
            <Sparkles className="h-3 w-3" />
            Preferences
          </Chip>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Settings
          </h1>
          <p className="mt-2 max-w-xl text-sm text-white/45">
            Tune the game to your taste. Everything is saved on this device.
          </p>
        </div>

        <div className="mt-6 space-y-5">
          <section className="glass rounded-3xl p-5 sm:p-6">
            <SectionHeading
              icon={Camera}
              title="Imagery provider"
              description="Panoramax is the primary free source, KartaView adds more coverage, and Mapillary is optional. Demo panoramas stay available as a keyless fallback."
            />
            <div className="mt-4 grid gap-2.5">
              {PROVIDER_LIST.map((provider) => {
                const Icon = PROVIDER_ICON[provider.id];
                const selected = settings.provider === provider.id;
                const locked = provider.requiresKey && !provider.configured;
                return (
                  <div
                    key={provider.id}
                    className={cn(
                      'relative rounded-2xl border p-3.5 transition-colors',
                      selected
                        ? 'border-violet-400/40 bg-violet-500/[0.08]'
                        : 'border-white/[0.07] bg-white/[0.02]',
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={cn(
                          'grid h-10 w-10 shrink-0 place-items-center rounded-xl border',
                          selected
                            ? 'border-violet-300/30 bg-violet-400/15 text-violet-200'
                            : 'border-white/[0.07] bg-white/[0.03] text-white/40',
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-display text-sm font-semibold text-white">
                            {provider.name}
                          </p>
                          {provider.id === 'demo' ? (
                            <Chip tone="teal">Bundled</Chip>
                          ) : !provider.requiresKey ? (
                            <Chip tone="teal">No key</Chip>
                          ) : provider.configured ? (
                            <Chip tone="teal">
                              <Check className="h-3 w-3" />
                              Key detected
                            </Chip>
                          ) : (
                            <Chip tone="amber">
                              <KeyRound className="h-3 w-3" />
                              Key required
                            </Chip>
                          )}
                          {selected ? <Chip tone="violet">Active</Chip> : null}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-white/45">
                          {provider.description}
                        </p>
                        {provider.requiresKey ? (
                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                            <code className="rounded-md border border-white/[0.08] bg-black/30 px-1.5 py-0.5 text-[10px] text-white/45">
                              {provider.envKey}
                            </code>
                            {provider.setupUrl ? (
                              <a
                                href={provider.setupUrl}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="inline-flex items-center gap-1 text-[10px] font-semibold text-violet-200/80 transition hover:text-violet-100"
                              >
                                Get a key
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            ) : null}
                          </div>
                        ) : null}
                        {locked ? (
                          <p className="mt-1.5 text-[10px] leading-relaxed text-amber-200/55">
                            {provider.setupHint}
                          </p>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        onClick={() => selectProvider(provider.id)}
                        disabled={selected || locked}
                        aria-pressed={selected}
                        className={cn(
                          'mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full border transition',
                          selected
                            ? 'border-violet-300/50 bg-violet-500 text-white'
                            : locked
                              ? 'cursor-not-allowed border-white/10 bg-white/[0.03]'
                              : 'border-white/20 bg-transparent hover:border-violet-300/60 hover:bg-violet-500/20',
                        )}
                        aria-label={`Use ${provider.name}`}
                      >
                        {selected ? <Check className="h-3.5 w-3.5" /> : null}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-300/15 bg-amber-400/[0.05] px-3 py-2.5">
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300/70" />
              <p className="text-[10px] leading-relaxed text-white/40">
                Panoramax and KartaView need no key. Mapillary uses a public client token that Vite
                embeds in the bundle, so restrict it to the scopes you need. Never commit a{' '}
                <code className="text-white/55">.env</code> file.
              </p>
            </div>
          </section>

          <section className="glass rounded-3xl p-5 sm:p-6">
            <SectionHeading
              icon={Volume2}
              title="Sound & feedback"
              description="Synthesised effects for pin drops, reveals and countdown ticks — no downloads."
            />
            <div className="mt-4">
              <SettingRow title="Sound effects" description="Clicks, pin drops, reveals and a final fanfare.">
                <Toggle
                  checked={settings.sound}
                  onChange={(checked) => updateSettings({ sound: checked })}
                  label="Sound effects"
                />
              </SettingRow>
              <SettingRow title="Volume" description="Adjust the loudness of all effects.">
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.volume}
                    onChange={(event) => updateSettings({ volume: Number(event.target.value) })}
                    className="range w-28 sm:w-40"
                    style={rangeStyle}
                    aria-label="Volume"
                  />
                  <span className="w-9 text-right text-[11px] font-semibold tabular-nums text-white/45">
                    {Math.round(settings.volume * 100)}%
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!settings.sound}
                    onClick={() => {
                      sound.configure(true, settings.volume);
                      sound.play('finish');
                    }}
                  >
                    Test
                  </Button>
                </div>
              </SettingRow>
            </div>
          </section>

          <section className="glass rounded-3xl p-5 sm:p-6">
            <SectionHeading
              icon={Timer}
              title="Gameplay"
              description="Timers, distances and motion. Mode rules like NMPZ always take priority."
            />
            <div className="mt-4">
              <SettingRow title="Round timer" description="Classic, No Move, NMPZ and Daily use this clock.">
                <Toggle
                  checked={settings.timer}
                  onChange={(checked) => updateSettings({ timer: checked })}
                  label="Round timer"
                />
              </SettingRow>
              <SettingRow title="Time per round" description="Only applies when the timer is on.">
                <div className="max-w-full overflow-x-auto pb-1">
                  <Segmented
                    ariaLabel="Time per round"
                    options={TIMER_OPTIONS}
                    value={settings.timerSeconds}
                    onChange={(value) => updateSettings({ timerSeconds: value })}
                  />
                </div>
              </SettingRow>
              <SettingRow title="Distance units" description="Used on the map, results and share text.">
                <Segmented
                  ariaLabel="Distance units"
                  options={[
                    { value: 'km' as const, label: 'Kilometres' },
                    { value: 'mi' as const, label: 'Miles' },
                  ]}
                  value={settings.units}
                  onChange={(value) => updateSettings({ units: value })}
                />
              </SettingRow>
              <SettingRow title="Animations" description="Ambient motion and transitions. Turn off for a calmer UI.">
                <Toggle
                  checked={settings.animations}
                  onChange={(checked) => updateSettings({ animations: checked })}
                  label="Animations"
                />
              </SettingRow>
            </div>
          </section>

          <section className="glass rounded-3xl p-5 sm:p-6">
            <SectionHeading
              icon={Trash2}
              title="Your data"
              description="WORLDHOP stores settings, stats and achievements in this browser only."
            />
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/30">Games</p>
                <p className="mt-1 font-display text-lg font-semibold text-white">
                  {formatInt(progress.stats.gamesPlayed)}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/30">Rounds</p>
                <p className="mt-1 font-display text-lg font-semibold text-white">
                  {formatInt(progress.stats.roundsPlayed)}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/30">History</p>
                <p className="mt-1 font-display text-lg font-semibold text-white">
                  {formatInt(progress.history.length)}
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  resetSettings();
                  toast({ title: 'Settings reset', description: 'Back to the defaults.', tone: 'success' });
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset settings
              </Button>
              <Button variant="danger" size="sm" onClick={() => setResetOpen(true)}>
                <Trash2 className="h-3.5 w-3.5" />
                Reset progress
              </Button>
            </div>
          </section>

          <section className="glass rounded-3xl p-5 sm:p-6">
            <SectionHeading
              icon={Globe2}
              title="Photo credits"
              description="Demo panoramas are real 360° photographs from Wikimedia Commons, used under their licences."
            />
            <details className="group mt-4">
              <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 text-xs font-semibold text-white/60 transition hover:bg-white/[0.05] hover:text-white">
                <span>{DEMO_LOCATIONS.length} demo panorama credits</span>
                <span className="text-[10px] font-medium text-white/30 group-open:hidden">Show</span>
                <span className="hidden text-[10px] font-medium text-white/30 group-open:inline">Hide</span>
              </summary>
              <div className="mt-2 max-h-96 space-y-1 overflow-y-auto pr-1">
                {DEMO_LOCATIONS.map((location) => (
                  <div
                    key={location.id}
                    className="rounded-xl border border-white/[0.05] bg-white/[0.015] px-3 py-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-white/70">
                          {location.place}, {location.country}
                        </p>
                        <p className="truncate text-[10px] text-white/35">
                          {location.panorama?.title}
                        </p>
                      </div>
                      <span className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.1em] text-white/30">
                        {location.panorama?.license}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span className="truncate text-[10px] text-white/35">
                        © {location.panorama?.author}
                      </span>
                      <a
                        href={location.panorama?.sourceUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold text-violet-200/70 transition hover:text-violet-100"
                      >
                        Source
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </details>
            <p className="mt-3 flex items-start gap-2 text-[10px] leading-relaxed text-white/35">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-300/60" />
              Panoramax imagery remains © its contributors under each photo’s licence (shown in-game).
              KartaView imagery remains © Grab and KartaView Contributors under CC BY-SA. Mapillary
              imagery remains © Mapillary contributors under CC BY-SA. This project is a fan-made
              demo and is not affiliated with GeoGuessr or any imagery provider.
            </p>
          </section>

          <section className="glass rounded-3xl p-5 sm:p-6">
            <SectionHeading
              icon={Info}
              title="About WORLDHOP"
              description="A small, fast geography guessing game built as a modern React app."
            />
            <div className="mt-4 grid gap-2 text-[11px] text-white/40 sm:grid-cols-2">
              <p>
                Version <span className="text-white/65">1.0.0</span>
              </p>
              <p>
                Imagery provider:{' '}
                <span className="text-white/65">{getProvider(settings.provider).name}</span>
              </p>
              <p>
                Build: <span className="text-white/65">Vite + React + TypeScript</span>
              </p>
              <p>
                Maps: <span className="text-white/65">Leaflet · Esri Dark Gray · OpenStreetMap</span>
              </p>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/30">
                Created by
              </span>
              <GitHubCredit />
            </div>
            <p className="mt-3 text-[10px] leading-relaxed text-white/30">
              No accounts, no tracking, no backend. All progress lives in this browser&apos;s
              LocalStorage. Clearing site data removes it permanently.
            </p>
          </section>
        </div>
      </main>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset all progress?"
        description="This clears every game, record and achievement. It cannot be undone."
        footer={
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="secondary" fullWidth onClick={() => setResetOpen(false)}>
              Keep my progress
            </Button>
            <Button variant="danger" fullWidth onClick={handleResetProgress}>
              <Trash2 className="h-4 w-4" />
              Reset everything
            </Button>
          </div>
        }
      >
        <div className="rounded-2xl border border-rose-400/20 bg-rose-500/[0.06] p-4">
          <p className="text-sm font-semibold text-rose-100">This will delete:</p>
          <ul className="mt-2 space-y-1 text-xs text-white/45">
            <li>• {formatInt(progress.stats.gamesPlayed)} completed games</li>
            <li>• {formatInt(progress.stats.roundsPlayed)} rounds of history</li>
            <li>• {formatInt(Object.keys(progress.achievements).length)} achievements</li>
            <li>• Daily streak and personal bests</li>
          </ul>
        </div>
      </Modal>
    </div>
  );
}
