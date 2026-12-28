import { performAction } from '../../perform-action.js';
import type { Turn } from '../../turn.js';

export function takeActions(turn: Turn) {
  for (const side of turn.order) {
    const move = turn.chosenMoves[side];

    if (move) turn.outcomes[side] = performAction(turn, side, move);
  }
}
