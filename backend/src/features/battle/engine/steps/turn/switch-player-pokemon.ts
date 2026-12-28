import { BattleLogKind } from '../../../../../common/types/battle-log-kind.enum.js';
import { Side } from '../../../types/side.enum.js';
import type { Turn } from '../../turn.js';

export function switchPlayerPokemon(turn: Turn, combatantIndex: number) {
  turn.active(Side.Player).confusionTurnsLeft = 0;
  turn.sendOut(Side.Player, combatantIndex);

  turn.log(
    BattleLogKind.Event,
    `You switched Pokémon to ${turn.nameOf(Side.Player)}.`,
  );
}
