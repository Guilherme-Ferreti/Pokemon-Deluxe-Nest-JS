import { createRequiredContext } from '@/shared/lib/required-context';
import type { GymPartyPokemon } from '../types/gym';
import type { useEliteFourRun } from './useEliteFourRun';

type GymActions = {
  party: GymPartyPokemon[];
  isBattleOngoing: boolean;
  isChallenging: boolean;
  challenge: (leaderId: string, pokemonIds: string[]) => Promise<unknown>;
  eliteFour: ReturnType<typeof useEliteFourRun>;
  startEliteFour: () => Promise<void>;
  continueEliteFour: () => Promise<void>;
};

export const [GymActionsContext, useGymActions] =
  createRequiredContext<GymActions>('The gyms are loaded by their page.');
