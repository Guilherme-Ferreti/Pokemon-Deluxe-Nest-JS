import type { Combatant } from '../../../common/schemas/battle-state.schema.js';
import { Ailment } from '../../../common/types/ailment.enum.js';
import { PokemonType } from '../../../common/types/pokemon-type.enum.js';
import type { Random } from '../../../common/utils/random.js';
import { ActionBlocker } from '../types/action-blocker.enum.js';
import type { BattleRules } from '../types/battle.js';
import { isFainted } from './combatants.js';
import type { InflictableAilment } from './move-roll.js';

const IMMUNE_TYPES: Partial<Record<InflictableAilment, PokemonType[]>> = {
  [Ailment.Burn]: [PokemonType.Fire],
  [Ailment.Freeze]: [PokemonType.Ice],
  [Ailment.Paralysis]: [PokemonType.Electric],
  [Ailment.Poison]: [PokemonType.Poison, PokemonType.Steel],
};

export function canInflict(
  ailment: InflictableAilment,
  target: Combatant,
): boolean {
  if (isFainted(target)) return false;
  if (ailment === Ailment.Confusion) return target.confusionTurnsLeft === 0;
  if (target.ailment !== null) return false;

  return !target.types.some((type) => IMMUNE_TYPES[ailment]?.includes(type));
}

export function rollAilmentTurns(
  ailment: InflictableAilment,
  { ailments }: BattleRules,
  random: Random,
): number {
  if (ailment === Ailment.Sleep) {
    return random.integer(ailments.sleepMinTurns, ailments.sleepMaxTurns);
  }

  if (ailment === Ailment.Confusion) {
    return random.integer(
      ailments.confusionMinTurns,
      ailments.confusionMaxTurns,
    );
  }

  return 0;
}

export function rollActionBlocker(
  { ailment, ailmentTurnsLeft, confusionTurnsLeft }: Combatant,
  { ailments }: BattleRules,
  random: Random,
): ActionBlocker | null {
  if (ailment === Ailment.Freeze && !random.chance(ailments.freezeThawChance)) {
    return ActionBlocker.Frozen;
  }

  if (ailment === Ailment.Sleep && ailmentTurnsLeft > 0) {
    return ActionBlocker.Asleep;
  }

  if (
    confusionTurnsLeft > 0 &&
    random.chance(ailments.confusionSelfHitChance)
  ) {
    return ActionBlocker.HurtItselfInConfusion;
  }

  if (
    ailment === Ailment.Paralysis &&
    random.chance(ailments.paralysisChance)
  ) {
    return ActionBlocker.Paralyzed;
  }

  return null;
}
