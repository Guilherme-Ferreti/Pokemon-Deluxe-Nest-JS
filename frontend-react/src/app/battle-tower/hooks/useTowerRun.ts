import { useRunningAction } from '@/shared/hooks/useRunningAction';
import { apiDelete, apiPost } from '@/shared/lib/api';

type TowerRunOptions = {
  onConflict: () => unknown;
};

/** Each action tells whether it was taken. One runs at a time. */
export function useTowerRun({ onConflict }: TowerRunOptions) {
  const { running, run } = useRunningAction<'start' | 'climb' | 'quit'>(
    onConflict,
  );

  return {
    running,
    start: (pokemonIds: string[]) =>
      run('start', () => apiPost('/battle-tower/run', { pokemonIds })),
    climb: () => run('climb', () => apiPost('/battle-tower/run/climb', {})),
    quit: () => run('quit', () => apiDelete('/battle-tower/run')),
  };
}
