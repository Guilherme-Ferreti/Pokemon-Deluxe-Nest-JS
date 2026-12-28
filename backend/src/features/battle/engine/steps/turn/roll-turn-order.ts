import { firstMoverChance } from '../../../mechanics/turn-order.js';
import { Side } from '../../../types/side.enum.js';
import type { Turn } from '../../turn.js';

export function rollTurnOrder(turn: Turn) {
  const chance = firstMoverChance(
    turn.active(Side.Player).level,
    turn.active(Side.Opponent).level,
  );

  turn.order = turn.random.chance(chance)
    ? [Side.Player, Side.Opponent]
    : [Side.Opponent, Side.Player];
}
