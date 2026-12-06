import { forwardRef, type ComponentProps, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { sound } from '../../lib/audio';

type ButtonVariant = 'primary' | 'mint' | 'secondary' | 'ghost' | 'danger' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends Omit<ComponentProps<typeof motion.button>, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  silent?: boolean;
  children?: ReactNode;
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'shine bg-gradient-to-r from-violet-600 via-violet-500 to-fuchsia-500 text-white shadow-[0_14px_40px_-14px_rgba(139,92,246,0.9)] hover:brightness-110 border border-white/10',
  mint:
    'shine bg-gradient-to-r from-teal-300 to-emerald-400 text-ink-950 shadow-[0_14px_40px_-14px_rgba(45,212,191,0.75)] hover:brightness-105 border border-white/20',
  secondary:
    'glass text-white hover:bg-white/[0.09] hover:border-white/15',
  ghost: 'text-white/65 hover:text-white hover:bg-white/[0.07]',
  danger:
    'border border-rose-400/30 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20 hover:border-rose-400/45',
  outline:
    'border border-white/15 bg-white/[0.02] text-white/90 hover:bg-white/[0.07] hover:border-white/25',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 rounded-xl px-3.5 text-xs font-semibold tracking-wide',
  md: 'h-11 rounded-xl px-5 text-sm font-semibold tracking-wide',
  lg: 'h-[52px] rounded-2xl px-7 text-[15px] font-semibold tracking-wide',
  icon: 'h-10 w-10 rounded-xl',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    fullWidth = false,
    silent = false,
    className,
    disabled,
    children,
    onClick,
    ...props
  },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      whileTap={disabled || loading ? undefined : { scale: 0.975 }}
      whileHover={disabled || loading ? undefined : { y: -1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      disabled={disabled || loading}
      onClick={(event) => {
        if (!silent) sound.play('click');
        onClick?.(event);
      }}
      className={cn(
        'relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap transition-all duration-200',
        'disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none',
        VARIANTS[variant],
        SIZES[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {children}
    </motion.button>
  );
});
