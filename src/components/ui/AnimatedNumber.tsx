import { useCountUp } from '../../hooks/useCountUp';
import { cn, formatInt } from '../../lib/utils';

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  enabled?: boolean;
  format?: (value: number) => string;
  className?: string;
}

export function AnimatedNumber({
  value,
  duration = 1100,
  enabled = true,
  format = formatInt,
  className,
}: AnimatedNumberProps) {
  const current = useCountUp(value, duration, enabled);
  return <span className={cn('tabular-nums', className)}>{format(current)}</span>;
}
