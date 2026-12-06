import { cn } from '../../lib/utils';

interface Option<T extends string | number> {
  value: T;
  label: string;
}

interface SegmentedProps<T extends string | number> {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  className?: string;
}

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: SegmentedProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex rounded-xl border border-white/10 bg-white/[0.04] p-1',
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={cn(
              'rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200',
              active
                ? 'bg-gradient-to-r from-violet-500/90 to-fuchsia-500/90 text-white shadow-[0_4px_16px_-6px_rgba(139,92,246,0.9)]'
                : 'text-white/45 hover:bg-white/5 hover:text-white/80',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
