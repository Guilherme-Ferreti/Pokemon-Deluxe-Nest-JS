import type { Combatant } from '../../../common/schemas/battle-state.schema.js';
import { catchRatePercentage } from '../../pokemon/mechanics/catch-rate.js';
import type { CatchRules } from '../types/battle.js';

export function catchChance(
  {
    currentHp,
    maxHp,
    ailment,
  }: Pick<Combatant, 'currentHp' | 'maxHp' | 'ailment'>,
  catchRate: number,
  ballMultiplier: number,
  { lowHpBonus, ailmentMultipliers }: CatchRules,
): number {
  const lowHpMultiplier = 1 + lowHpBonus * (1 - currentHp / maxHp);
  const ailmentMultiplier = ailment ? ailmentMultipliers[ailment] : 1;

  return Math.min(
    100,
    catchRatePercentage(catchRate) *
      ballMultiplier *
      lowHpMultiplier *
      ailmentMultiplier,
  );
}

export function isNight(
  date: Date,
  { nightStartsAt, nightEndsAt }: CatchRules,
): boolean {
  const hour = date.getHours();

  return hour >= nightStartsAt || hour < nightEndsAt;
}
