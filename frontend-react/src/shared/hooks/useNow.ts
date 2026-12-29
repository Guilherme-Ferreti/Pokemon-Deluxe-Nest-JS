import { useEffect, useState } from 'react';

/** The current time in milliseconds, updated on an interval. */
export function useNow(interval: number): number {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), interval);

    return () => clearInterval(timer);
  }, [interval]);

  return now;
}
