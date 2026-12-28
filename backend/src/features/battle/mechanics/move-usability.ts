import type { Combatant } from '../../../common/schemas/battle-state.schema.js';
import { SpeciesTrait } from '../../../common/types/species-trait.enum.js';
import type { BattleMove, BattleSpecies } from '../types/battle.js';

export const isOncePerBattle = ({
  isZMove,
  isDynamaxMove,
}: Pick<BattleMove, 'isZMove' | 'isDynamaxMove'>) => isZMove || isDynamaxMove;

export const isAlreadyUsed = (
  move: BattleMove,
  { usedOncePerBattleMoveIds }: Combatant,
) => isOncePerBattle(move) && usedOncePerBattleMoveIds.includes(move.id);

export const isAllowedForSpecies = (
  { isDynamaxMove }: BattleMove,
  { traits }: BattleSpecies,
) => !isDynamaxMove || traits.includes(SpeciesTrait.Gmax);

export const isUsable = (
  move: BattleMove,
  combatant: Combatant,
  species: BattleSpecies,
) => !isAlreadyUsed(move, combatant) && isAllowedForSpecies(move, species);
