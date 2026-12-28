import { isUsable } from '../../../mechanics/move-usability.js';
import { Side } from '../../../types/side.enum.js';
import type { Turn } from '../../turn.js';

export function chooseOpponentMove(turn: Turn) {
  const combatant = turn.active(Side.Opponent);
  const species = turn.speciesOf(combatant);

  const usableMoves = combatant.moveIds
    .map((id) => turn.findMove(id))
    .filter((move) => isUsable(move, combatant, species));

  if (usableMoves.length === 0) {
    throw new Error('The opponent has no move it can use.');
  }

  turn.chosenMoves[Side.Opponent] = turn.random.pick(usableMoves);
}
