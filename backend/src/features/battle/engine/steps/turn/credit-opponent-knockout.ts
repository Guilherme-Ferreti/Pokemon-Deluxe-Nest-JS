import { isFainted } from '../../../mechanics/combatants.js';
import { Side } from '../../../types/side.enum.js';
import type { Turn } from '../../turn.js';

export function creditOpponentKnockout(turn: Turn) {
  const opponent = turn.active(Side.Opponent);

  if (isFainted(opponent)) {
    opponent.knockedOutBy ??= turn.state.playerSide.activeIndex;
  }
}
