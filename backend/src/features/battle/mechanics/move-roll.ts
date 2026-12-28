import { Ailment } from '../../../common/types/ailment.enum.js';
import type { Random } from '../../../common/utils/random.js';
import type { BattleMove, BattleRules } from '../types/battle.js';

export type InflictableAilment = Exclude<Ailment, Ailment.Unknown>;

export interface MoveHit {
  isCritical: boolean;
  randomFactor: number;
}

export interface MoveRoll {
  hasHit: boolean;
  hits: MoveHit[];
  causesFlinch: boolean;
  ailment: InflictableAilment | null;
}

export function rollMove(
  move: BattleMove,
  rules: BattleRules,
  random: Random,
): MoveRoll {
  if (!random.chance(move.accuracy)) {
    return { hasHit: false, hits: [], causesFlinch: false, ailment: null };
  }

  return {
    hasHit: true,
    hits: rollHits(move, rules, random),
    causesFlinch:
      move.flinchChance !== null && random.chance(move.flinchChance),
    ailment: rollAilment(move, random),
  };
}

function rollHits(move: BattleMove, rules: BattleRules, random: Random) {
  if (move.power === null) return [];

  return Array.from({ length: rollHitCount(move, random) }, () => ({
    isCritical: random.chance(rules.criticalHitChance),
    randomFactor: random.float(rules.damageRandomMin, 1),
  }));
}

function rollHitCount({ minHits, maxHits }: BattleMove, random: Random) {
  const min = minHits ?? 1;
  const max = maxHits ?? min;

  return min === max ? min : random.integer(min, max);
}

function rollAilment(
  { ailment, ailmentChance }: BattleMove,
  random: Random,
): InflictableAilment | null {
  if (ailment === null || !random.chance(ailmentChance ?? 100)) return null;

  return ailment === Ailment.Unknown
    ? random.pick([Ailment.Burn, Ailment.Paralysis, Ailment.Freeze] as const)
    : ailment;
}
