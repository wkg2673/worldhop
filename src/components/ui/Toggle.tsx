import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
}

export function Toggle({ checked, onChange, label, disabled }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative h-7 w-12 shrink-0 rounded-full border transition-colors duration-300',
        checked
          ? 'border-violet-300/30 bg-gradient-to-r from-violet-500 to-fuchsia-500'
          : 'border-white/10 bg-white/10',
        disabled && 'cursor-not-allowed opacity-40',
      )}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 550, damping: 32 }}
        className={cn(
          'absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow-md',
          checked ? 'left-[25px]' : 'left-[3px]',
        )}
      />
    </button>
  );
}
