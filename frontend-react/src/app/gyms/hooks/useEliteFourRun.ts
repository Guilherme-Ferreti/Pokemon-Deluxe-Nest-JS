import { useRunningAction } from '@/shared/hooks/useRunningAction';
import { apiDelete, apiPost } from '@/shared/lib/api';
import type { Region } from '@/shared/lib/labels';

type EliteFourRunOptions = {
  onConflict: () => unknown;
};

/** Each action tells whether it was taken. One runs at a time. */
export function useEliteFourRun({ onConflict }: EliteFourRunOptions) {
  const { running, run } = useRunningAction<'start' | 'continue' | 'quit'>(
    onConflict,
  );

  return {
    running,
    start: (region: Region) =>
      run('start', () => apiPost('/elite-four/run', { region })),
    continueRun: () =>
      run('continue', () => apiPost('/elite-four/run/continue', {})),
    quit: () => run('quit', () => apiDelete('/elite-four/run')),
  };
}
