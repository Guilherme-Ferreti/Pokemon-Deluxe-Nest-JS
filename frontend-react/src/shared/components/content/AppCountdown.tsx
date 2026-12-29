import { IconClock } from '@tabler/icons-react';
import { useEffect, useEffectEvent, type ComponentProps } from 'react';
import { Progress } from '@/shared/components/ui/progress';
import { useNow } from '@/shared/hooks/useNow';

type AppCountdownProps = ComponentProps<'div'> & {
  startDate: Date;
  endDate: Date;
  onComplete: () => void;
};

const SECOND_IN_MS = 1000;

export function AppCountdown({
  startDate,
  endDate,
  onComplete,
  ...props
}: AppCountdownProps) {
  const now = useNow(SECOND_IN_MS);

  const secondsLeft = Math.max(
    Math.ceil((endDate.getTime() - now) / SECOND_IN_MS),
    0,
  );

  const days = Math.floor(secondsLeft / 86_400);

  const hours = Math.floor((secondsLeft % 86_400) / 3600);

  const minutes = Math.floor((secondsLeft % 3600) / 60);

  const seconds = secondsLeft % 60;

  function getProgress() {
    if (secondsLeft === 0) return 100;

    const start = startDate.getTime();
    const elapsed = now - start;
    const duration = endDate.getTime() - start;

    return Math.min(Math.max((elapsed / duration) * 100, 0), 100);
  }

  const progress = getProgress();

  const isComplete = secondsLeft === 0;

  const complete = useEffectEvent(onComplete);

  useEffect(() => {
    if (isComplete) complete();
  }, [isComplete]);

  return (
    <div
      className="flex flex-col items-center gap-2"
      {...props}
    >
      <span className="flex items-center gap-1 text-xs text-muted-foreground">
        <IconClock className="size-4" />
        <span className="min-w-[12ch] tabular-nums">
          {days}d {hours}h {minutes}m {seconds}s
        </span>
      </span>
      <div className="flex w-full items-center justify-between gap-2">
        <Progress
          aria-label="Time elapsed"
          value={progress}
        />
        <span className="w-[4ch] text-center text-xs text-muted-foreground">
          {Math.floor(progress)}%
        </span>
      </div>
    </div>
  );
}
