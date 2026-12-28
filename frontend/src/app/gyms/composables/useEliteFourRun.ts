import { reactive, ref } from 'vue';
import { ApiConflictError, apiDelete, apiPost } from '@/shared/lib/api';
import type { Region } from '@/shared/lib/labels';

type EliteFourAction = 'start' | 'continue' | 'quit';

type EliteFourRunOptions = {
  onConflict: () => unknown;
};

/** Each action tells whether it was taken. One runs at a time. */
export function useEliteFourRun({ onConflict }: EliteFourRunOptions) {
  const running = ref<EliteFourAction>();

  async function act(action: EliteFourAction, request: () => Promise<void>) {
    if (running.value) return false;

    running.value = action;

    try {
      await request();

      return true;
    } catch (error) {
      if (error instanceof ApiConflictError) await onConflict();

      return false;
    } finally {
      running.value = undefined;
    }
  }

  return reactive({
    running,
    start: (region: Region) =>
      act('start', () => apiPost('/elite-four/run', { region })),
    continueRun: () =>
      act('continue', () => apiPost('/elite-four/run/continue', {})),
    quit: () => act('quit', () => apiDelete('/elite-four/run')),
  });
}
