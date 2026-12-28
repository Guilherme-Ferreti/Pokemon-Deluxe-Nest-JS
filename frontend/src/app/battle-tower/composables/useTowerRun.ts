import { reactive, ref } from 'vue';
import { ApiConflictError, apiDelete, apiPost } from '@/shared/lib/api';

type TowerRunAction = 'start' | 'climb' | 'quit';

type TowerRunOptions = {
  onConflict: () => unknown;
};

/** Each action tells whether it was taken. One runs at a time. */
export function useTowerRun({ onConflict }: TowerRunOptions) {
  const running = ref<TowerRunAction>();

  async function act(action: TowerRunAction, request: () => Promise<void>) {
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
    start: (pokemonIds: string[]) =>
      act('start', () => apiPost('/battle-tower/run', { pokemonIds })),
    climb: () => act('climb', () => apiPost('/battle-tower/run/climb', {})),
    quit: () => act('quit', () => apiDelete('/battle-tower/run')),
  });
}
