import { createRequiredContext } from '@/shared/lib/required-context';
import type { TowerActiveMember } from '../types/tower';
import type { useTowerRun } from './useTowerRun';

type TowerActions = {
  run: ReturnType<typeof useTowerRun>;
  start: (pokemonIds: string[]) => Promise<void>;
  climb: () => Promise<void>;
  quit: () => Promise<boolean>;
  reorderTeam: (team: TowerActiveMember[]) => Promise<void>;
};

export const [TowerActionsContext, useTowerActions] =
  createRequiredContext<TowerActions>(
    'The Battle Tower is loaded by its page.',
  );
