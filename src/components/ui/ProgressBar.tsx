import { cn } from '../../lib/utils';

export function ProgressBar({
  value,
  max = 100,
  className,
  barClassName,
}: {
  value: number;
  max?: number;
  className?: string;
  barClassName?: string;
}) {
  const percentage = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]', className)}>
      <div
        className={cn(
          'h-full rounded-full bg-gradient-to-r from-violet-400 to-teal-300 transition-[width] duration-700',
          barClassName,
        )}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
