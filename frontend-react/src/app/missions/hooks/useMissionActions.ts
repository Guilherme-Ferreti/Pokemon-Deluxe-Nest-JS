import { createRequiredContext } from '@/shared/lib/required-context';
import type { Mission } from '../types/missions';

type MissionActions = {
  /** The mission being claimed or rerolled. */
  busyId: string | undefined;
  claim: (mission: Mission, acceptOverflow?: boolean) => Promise<unknown>;
  reroll: (mission: Mission) => Promise<unknown>;
};

export const [MissionActionsContext, useMissionActions] =
  createRequiredContext<MissionActions>(
    'The missions are loaded by their page.',
  );
