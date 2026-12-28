export interface BoostRules {
  maxBoost: number;
  safeUntil: number;
  failureStep: number;
}

export interface BoostStoneUse {
  boost: number;
  maxStones: number;
  targetBoost?: number | null;
}

/** Chance in % that the next stone fails, or null at the max boost. */
export function boostFailureChance(
  boost: number,
  { maxBoost, safeUntil, failureStep }: BoostRules,
) {
  if (boost >= maxBoost) return null;
  if (boost < safeUntil) return 0;

  return (boost - safeUntil + 1) * failureStep;
}

export function rollBoostStones(
  { boost: boostBefore, maxStones, targetBoost }: BoostStoneUse,
  rules: BoostRules,
) {
  const goal = Math.min(targetBoost ?? rules.maxBoost, rules.maxBoost);
  let boost = boostBefore;
  let stonesUsed = 0;

  while (stonesUsed < maxStones && boost < goal) {
    const failureChance = boostFailureChance(boost, rules) ?? 100;

    if (Math.random() * 100 >= failureChance) boost++;

    stonesUsed++;
  }

  const successes = boost - boostBefore;

  return {
    stonesUsed,
    successes,
    failures: stonesUsed - successes,
    boostBefore,
    boostAfter: boost,
  };
}
