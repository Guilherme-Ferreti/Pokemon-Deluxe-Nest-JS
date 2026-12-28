import type { MissionGoalParameters } from '../../../common/types/mission-goal-parameters.js';
import { MissionGoal } from '../../../common/types/mission-goal.enum.js';
import type { WildCatch } from '../../pokemon/events/pokemon-caught.event.js';

export interface MissionAdvance {
  goal: MissionGoal;
  /** For a goal to reach, the value reached so far. Otherwise, how many to add. */
  amount?: number;
  wildCatch?: WildCatch;
}

interface Mission {
  goal: MissionGoal;
  goalParameters: MissionGoalParameters;
  progress: number;
  target: number;
}

const GOALS_TO_REACH = [
  MissionGoal.ReachLevel,
  MissionGoal.ReachBoost,
  MissionGoal.BeatGym,
  MissionGoal.EarnRegionBadges,
  MissionGoal.BecomeChampion,
  MissionGoal.ClimbTowerFloors,
];

export function progressAfter(mission: Mission, advance: MissionAdvance) {
  const { goal, progress, target } = mission;
  const { amount = 1 } = advance;

  if (!isAdvancedBy(mission, advance)) return progress;

  return Math.min(
    GOALS_TO_REACH.includes(goal)
      ? Math.max(progress, amount)
      : progress + amount,
    target,
  );
}

function isAdvancedBy(
  { goal, goalParameters }: Mission,
  { goal: advancedGoal, wildCatch }: MissionAdvance,
) {
  const { type, area, level } = goalParameters;

  return (
    goal === advancedGoal &&
    (!type || !!wildCatch?.types.includes(type)) &&
    (!area || wildCatch?.area === area) &&
    (!level || (wildCatch?.level ?? 0) >= level)
  );
}
