import { PokemonAlreadyActiveException } from '../../../exceptions/pokemon-already-active.exception.js';
import { PokemonHasFaintedException } from '../../../exceptions/pokemon-has-fainted.exception.js';
import { PokemonNotInBattleException } from '../../../exceptions/pokemon-not-in-battle.exception.js';
import { isFainted } from '../../../mechanics/combatants.js';
import type { Turn } from '../../turn.js';

export function ensureSwitchIsAllowed(turn: Turn, combatantIndex: number) {
  const { combatants, activeIndex } = turn.state.playerSide;
  const combatant = combatants[combatantIndex];

  if (!combatant) throw new PokemonNotInBattleException();

  const name = turn.pokemonName(combatant);

  if (combatantIndex === activeIndex) {
    throw new PokemonAlreadyActiveException(name);
  }

  if (isFainted(combatant)) throw new PokemonHasFaintedException(name);
}
