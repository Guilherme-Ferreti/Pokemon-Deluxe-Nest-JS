import { useEffect, useEffectEvent, useRef } from 'react';
import { useNow } from '@/shared/hooks/useNow';
import { cn } from '@/shared/lib/utils';

type MissionResetCountdownProps = {
  resetsAt: string;
  onComplete: () => void;
  className?: string;
};

const SECOND_IN_MS = 1000;

export function MissionResetCountdown({
  resetsAt,
  onComplete,
  className,
}: MissionResetCountdownProps) {
  const now = useNow(SECOND_IN_MS);

  const secondsLeft = Math.max(
    Math.ceil((new Date(resetsAt).getTime() - now) / SECOND_IN_MS),
    0,
  );

  const formattedTimeLeft = [
    Math.floor(secondsLeft / 3600),
    Math.floor((secondsLeft % 3600) / 60),
    secondsLeft % 60,
  ]
    .map((part) => String(part).padStart(2, '0'))
    .join(':');

  const isComplete = secondsLeft === 0;

  const complete = useEffectEvent(onComplete);

  const wasComplete = useRef(isComplete);

  // Not if it starts complete, or a clock that is ahead would reload forever.
  useEffect(() => {
    if (isComplete && !wasComplete.current) complete();

    wasComplete.current = isComplete;
  }, [isComplete]);

  return (
    <span className={cn('tabular-nums', className)}>{formattedTimeLeft}</span>
  );
}
