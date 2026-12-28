import type { Combatant } from '../../../common/schemas/battle-state.schema.js';
import { Ailment } from '../../../common/types/ailment.enum.js';
import { calculateStats } from '../../pokemon/mechanics/stats.js';
import { typeMultiplier } from '../../pokemon/mechanics/type-effectiveness.js';
import type { BattleMove, GameRules } from '../types/battle.js';
import type { MoveHit } from './move-roll.js';

const atLeastOne = (damage: number) => Math.max(1, Math.floor(damage));

export function hitDamage(
  attacker: Combatant,
  defender: Combatant,
  { power, type }: Pick<BattleMove, 'power' | 'type'>,
  { isCritical, randomFactor }: MoveHit,
  { battle, pokemon }: GameRules,
): number {
  const effectiveness = typeMultiplier(type, defender.types);

  if (power === null || effectiveness === 0) return 0;

  const stab = attacker.types.includes(type) ? battle.stabMultiplier : 1;
  const critical = isCritical ? battle.criticalHitMultiplier : 1;
  const burn =
    attacker.ailment === Ailment.Burn
      ? battle.ailments.burnDamageDoneMultiplier
      : 1;

  return atLeastOne(
    power *
      calculateStats(attacker, pokemon).attack *
      stab *
      effectiveness *
      critical *
      randomFactor *
      burn *
      calculateStats(defender, pokemon).damageTaken,
  );
}

export function confusionDamage(
  combatant: Combatant,
  { battle, pokemon }: GameRules,
): number {
  const { attack, damageTaken } = calculateStats(combatant, pokemon);

  return atLeastOne(
    battle.ailments.confusionSelfHitPower * attack * damageTaken,
  );
}

export function endOfTurnDamage(
  { ailment, maxHp }: Pick<Combatant, 'ailment' | 'maxHp'>,
  { battle: { ailments } }: GameRules,
): number {
  if (ailment === Ailment.Burn) {
    return atLeastOne((maxHp * ailments.burnDamagePercentage) / 100);
  }

  if (ailment === Ailment.Poison) {
    return atLeastOne((maxHp * ailments.poisonDamagePercentage) / 100);
  }

  return 0;
}
