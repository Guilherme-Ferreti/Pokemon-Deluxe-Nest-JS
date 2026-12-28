import type { Combatant } from '../../../../../common/schemas/battle-state.schema.js';
import { PokemonHasFaintedException } from '../../../exceptions/pokemon-has-fainted.exception.js';
import { PokemonNotInBattleException } from '../../../exceptions/pokemon-not-in-battle.exception.js';
import { isFainted } from '../../../mechanics/combatants.js';
import type { Turn } from '../../turn.js';

export function findPlayerCombatant(turn: Turn, index: number): Combatant {
  const combatant = turn.state.playerSide.combatants[index];

  if (!combatant) throw new PokemonNotInBattleException();

  return combatant;
}

export function ensureCanBattle(turn: Turn, combatant: Combatant) {
  if (isFainted(combatant)) {
    throw new PokemonHasFaintedException(turn.pokemonName(combatant));
  }
}
