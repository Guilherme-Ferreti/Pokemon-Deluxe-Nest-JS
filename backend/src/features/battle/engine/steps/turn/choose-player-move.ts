import { DynamaxMoveNotAllowedException } from '../../../exceptions/dynamax-move-not-allowed.exception.js';
import { EmptyMoveSlotException } from '../../../exceptions/empty-move-slot.exception.js';
import { OncePerBattleMoveAlreadyUsedException } from '../../../exceptions/once-per-battle-move-already-used.exception.js';
import {
  isAllowedForSpecies,
  isAlreadyUsed,
} from '../../../mechanics/move-usability.js';
import { Side } from '../../../types/side.enum.js';
import type { Turn } from '../../turn.js';

export function choosePlayerMove(turn: Turn, moveSlot: number) {
  const combatant = turn.active(Side.Player);
  const moveId = combatant.moveIds.at(moveSlot - 1);

  if (moveSlot < 1 || !moveId) throw new EmptyMoveSlotException();

  const move = turn.findMove(moveId);

  if (isAlreadyUsed(move, combatant)) {
    throw new OncePerBattleMoveAlreadyUsedException(move.name);
  }

  if (!isAllowedForSpecies(move, turn.speciesOf(combatant))) {
    throw new DynamaxMoveNotAllowedException(move.name);
  }

  turn.chosenMoves[Side.Player] = move;
}
