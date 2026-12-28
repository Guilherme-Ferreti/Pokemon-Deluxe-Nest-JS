const MINUTE_IN_SECONDS = 60;
const HOUR_IN_SECONDS = 60 * MINUTE_IN_SECONDS;
const DAY_IN_SECONDS = 24 * HOUR_IN_SECONDS;

function formatDuration(seconds: number): string {
  const [unit, unitInSeconds] =
    seconds >= DAY_IN_SECONDS
      ? ['day', DAY_IN_SECONDS]
      : seconds >= HOUR_IN_SECONDS
        ? ['hour', HOUR_IN_SECONDS]
        : (['minute', MINUTE_IN_SECONDS] as const);
  const amount = Math.max(1, Math.floor(seconds / Number(unitInSeconds)));

  return `${amount} ${unit}${amount === 1 ? '' : 's'}`;
}

const secondsUntil = (date: string) =>
  (new Date(date).getTime() - Date.now()) / 1000;

export function formatTimeLeft(date: string): string | null {
  const seconds = secondsUntil(date);

  return seconds > 0 ? formatDuration(seconds) : null;
}

export function formatTimeAgo(date: string): string {
  const seconds = -secondsUntil(date);

  return seconds < MINUTE_IN_SECONDS
    ? 'just now'
    : `${formatDuration(seconds)} ago`;
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatJoinDate(date: string): string {
  const joinedAt = new Date(date);

  if (joinedAt.toDateString() === new Date().toDateString()) {
    return 'Joined today';
  }

  const month = joinedAt.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });

  return `Joined ${month}`;
}
