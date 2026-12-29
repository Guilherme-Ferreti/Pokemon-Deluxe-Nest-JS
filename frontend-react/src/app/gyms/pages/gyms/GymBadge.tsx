import { IconAward } from '@tabler/icons-react';
import { cn } from '@/shared/lib/utils';

type GymBadgeProps = {
  isEarned: boolean;
};

export function GymBadge({ isEarned }: GymBadgeProps) {
  return (
    <span
      className={cn(
        'flex size-14 shrink-0 items-center justify-center rounded-xl border-2',
        isEarned
          ? 'border-amber-400 bg-amber-50 text-amber-600 dark:border-amber-500 dark:bg-amber-950 dark:text-amber-400'
          : 'border-dashed border-muted-foreground/40 text-muted-foreground',
      )}
    >
      <IconAward
        className="size-7"
        aria-label={isEarned ? 'Badge earned' : 'Badge not earned yet'}
      />
    </span>
  );
}
