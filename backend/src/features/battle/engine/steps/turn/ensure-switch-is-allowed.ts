import { PokemonAlreadyActiveException } from '../../../exceptions/pokemon-already-active.exception.js';
import type { Turn } from '../../turn.js';
import { ensureCanBattle, findPlayerCombatant } from './player-combatants.js';

export function ensureSwitchIsAllowed(turn: Turn, combatantIndex: number) {
  const combatant = findPlayerCombatant(turn, combatantIndex);

  if (combatantIndex === turn.state.playerSide.activeIndex) {
    throw new PokemonAlreadyActiveException(turn.pokemonName(combatant));
  }

  ensureCanBattle(turn, combatant);
}
