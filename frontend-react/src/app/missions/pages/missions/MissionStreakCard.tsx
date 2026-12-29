import { Card } from '@/shared/components/ui/card';
import { cn, countOf } from '@/shared/lib/utils';

type MissionStreakCardProps = {
  streak: number;
  bonusEvery: number;
};

export function MissionStreakCard({
  streak,
  bonusEvery,
}: MissionStreakCardProps) {
  /** On the day of a bonus every dot is filled. */
  const filledDots = streak === 0 ? 0 : ((streak - 1) % bonusEvery) + 1;

  return (
    <Card
      className="flex-row flex-wrap items-center justify-between gap-4 px-6"
      data-test="mission-streak-card"
    >
      <div className="flex flex-col gap-0.5">
        <span className="font-semibold tabular-nums">
          Streak: {countOf(streak, 'day')}
        </span>
        <span className="text-sm text-muted-foreground">
          Finish all 3 dailies every day. Every {bonusEvery} days in a row gives
          a bonus boost stone.
        </span>
      </div>
      <div
        className="flex gap-1.5"
        role="img"
        aria-label={`${filledDots} of ${bonusEvery} days toward the streak bonus`}
      >
        {Array.from({ length: bonusEvery }, (_, index) => index + 1).map(
          (dot) => (
            <span
              className={cn(
                'size-3.5 rounded-full border-2',
                dot <= filledDots
                  ? 'border-green-600 bg-green-600 dark:border-green-400 dark:bg-green-400'
                  : 'border-border',
              )}
              key={dot}
            />
          ),
        )}
      </div>
    </Card>
  );
}
