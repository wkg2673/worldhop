import { Camera, FlaskConical, Globe2, Map } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { getProvider } from '../../providers';
import { cn } from '../../lib/utils';

export function ProviderBadge({
  className,
  onClick,
  compact = false,
}: {
  className?: string;
  onClick?: () => void;
  compact?: boolean;
}) {
  const { settings } = useSettings();
  const provider = getProvider(settings.provider);
  const demo = provider.id === 'demo';
  const Icon =
    provider.id === 'panoramax'
      ? Camera
      : provider.id === 'kartaview'
        ? Map
        : demo
          ? FlaskConical
          : Globe2;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition',
        demo
          ? 'border-amber-400/25 bg-amber-400/[0.08] text-amber-200/90 hover:bg-amber-400/[0.14]'
          : 'border-teal-400/25 bg-teal-400/[0.08] text-teal-200/90 hover:bg-teal-400/[0.14]',
        !onClick && 'cursor-default',
        className,
      )}
      title={provider.tagline}
    >
      <Icon className="h-3.5 w-3.5" />
      {compact ? provider.shortName : `${provider.shortName} imagery`}
    </button>
  );
}
