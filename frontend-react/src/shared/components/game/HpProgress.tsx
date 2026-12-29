import { Progress } from '@/shared/components/ui/progress';
import { cn } from '@/shared/lib/utils';

type HpProgressProps = {
  percentage: number;
  label: string;
  className?: string;
};

const indicatorColors = {
  good: '*:data-[slot=progress-indicator]:bg-green-600 dark:*:data-[slot=progress-indicator]:bg-green-500',
  warning:
    '*:data-[slot=progress-indicator]:bg-yellow-500 dark:*:data-[slot=progress-indicator]:bg-yellow-400',
  danger: '*:data-[slot=progress-indicator]:bg-destructive',
};

export function HpProgress({ percentage, label, className }: HpProgressProps) {
  function getLevel(): keyof typeof indicatorColors {
    if (percentage > 50) {
      return 'good';
    }

    return percentage >= 20 ? 'warning' : 'danger';
  }

  const level = getLevel();

  return (
    <Progress
      className={cn(
        'min-w-0 flex-1 *:data-[slot=progress-indicator]:duration-1000 *:data-[slot=progress-indicator]:ease-out motion-reduce:*:data-[slot=progress-indicator]:transition-none',
        indicatorColors[level],
        className,
      )}
      value={percentage}
      aria-label={label}
    />
  );
}
