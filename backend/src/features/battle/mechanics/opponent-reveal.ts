import type { BattleSide } from '../../../common/schemas/battle-state.schema.js';
import { BattleType } from '../../../common/types/battle-type.enum.js';

const SECRET_TEAM_BATTLES = [BattleType.Gym, BattleType.EliteFour];

/** Gym leaders and the Elite Four only show the Pokémon they sent out. */
export const isOpponentRevealed = (
  type: BattleType,
  { combatants, activeIndex }: BattleSide,
  index: number,
) =>
  !SECRET_TEAM_BATTLES.includes(type) ||
  index === activeIndex ||
  combatants[index].hasEnteredField;
