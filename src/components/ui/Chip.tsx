import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

export function Chip({
  children,
  className,
  tone = 'default',
}: {
  children: ReactNode;
  className?: string;
  tone?: 'default' | 'violet' | 'teal' | 'amber' | 'rose';
}) {
  const tones = {
    default: 'border-white/10 bg-white/[0.05] text-white/55',
    violet: 'border-violet-400/25 bg-violet-500/10 text-violet-200',
    teal: 'border-teal-400/25 bg-teal-500/10 text-teal-200',
    amber: 'border-amber-400/25 bg-amber-500/10 text-amber-200',
    rose: 'border-rose-400/25 bg-rose-500/10 text-rose-200',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em]',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
