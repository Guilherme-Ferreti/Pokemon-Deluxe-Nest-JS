import { EliteFourRunStatus } from '../../../common/types/elite-four-run-status.enum.js';
import { TrainerRole } from '../../../common/types/trainer-role.enum.js';
import type { EliteFourRun } from '../../../database/schemas/elite-four-runs.schema.js';
import type { Trainer } from '../../../database/schemas/trainers.schema.js';

/** Stages 1 to 4 are the members, in order. */
export const CHAMPION_STAGE = 5;

export const stageOf = ({
  role,
  position,
}: Pick<Trainer, 'role' | 'position'>) =>
  role === TrainerRole.Champion ? CHAMPION_STAGE : position;

export function describeSteps(
  { stage, status }: Pick<EliteFourRun, 'stage' | 'status'>,
  opponents: Pick<Trainer, 'name' | 'role' | 'position'>[],
) {
  const isWon = status === EliteFourRunStatus.Won;

  return opponents
    .toSorted((a, b) => stageOf(a) - stageOf(b))
    .map((opponent) => ({
      name: opponent.name,
      isBeaten: isWon || stageOf(opponent) < stage,
      isCurrent: !isWon && stageOf(opponent) === stage,
    }));
}
