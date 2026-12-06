import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

export function Logo({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <motion.span
        className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-gradient-to-br from-violet-500/25 to-teal-500/15 shadow-[0_0_30px_-8px_rgba(139,92,246,0.7)]"
        whileHover={{ rotate: 12, scale: 1.04 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
      >
        <svg viewBox="0 0 40 40" className="h-6 w-6" aria-hidden="true">
          <defs>
            <linearGradient id="logo-stroke" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#c4b5fd" />
              <stop offset="1" stopColor="#2dd4bf" />
            </linearGradient>
          </defs>
          <circle cx="20" cy="20" r="12" fill="none" stroke="url(#logo-stroke)" strokeWidth="2" />
          <ellipse cx="20" cy="20" rx="5" ry="12" fill="none" stroke="url(#logo-stroke)" strokeWidth="1.6" opacity="0.7" />
          <path d="M8 16h24M8 24h24" stroke="url(#logo-stroke)" strokeWidth="1.5" opacity="0.6" />
          <circle cx="28" cy="12" r="3.1" fill="#2dd4bf" stroke="#090910" strokeWidth="1.6" />
        </svg>
      </motion.span>
      {!compact ? (
        <span className="font-display text-[1.35rem] font-semibold leading-none tracking-[0.16em] text-white">
          WORLD<span className="text-gradient">HOP</span>
        </span>
      ) : null}
    </div>
  );
}
