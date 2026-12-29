import { useCallback } from 'react';
import { ApiConflictError } from '@/shared/lib/api';
import { useLiveState } from './useLiveState';

/**
 * Runs one action at a time, and tells which one. A conflict means the page
 * shows something outdated, so that's when `onConflict` reloads it.
 */
export function useRunningAction<Action extends string | number>(
  onConflict?: () => unknown,
) {
  const [running, setRunning, getRunning] = useLiveState<Action | undefined>(
    undefined,
  );

  /** Tells whether the action was taken. */
  const run = useCallback(
    async (action: Action, task: () => Promise<unknown>) => {
      if (getRunning() !== undefined) return false;

      setRunning(action);

      try {
        await task();

        return true;
      } catch (error) {
        if (error instanceof ApiConflictError) await onConflict?.();

        return false;
      } finally {
        setRunning(undefined);
      }
    },
    [getRunning, onConflict, setRunning],
  );

  return { running, run };
}
