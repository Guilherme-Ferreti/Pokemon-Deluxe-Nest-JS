import type {
  BattleSide,
  Combatant,
} from '../../../common/schemas/battle-state.schema.js';

export const isFainted = ({ currentHp }: Pick<Combatant, 'currentHp'>) =>
  currentHp === 0;

export const hasCombatantsLeft = ({ combatants }: BattleSide) =>
  combatants.some((combatant) => !isFainted(combatant));
