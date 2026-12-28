import { BattleLogKind } from '../../../../../common/types/battle-log-kind.enum.js';
import { BattleStatus } from '../../../../../common/types/battle-status.enum.js';
import { hasCombatantsLeft, isFainted } from '../../../mechanics/combatants.js';
import { Side } from '../../../types/side.enum.js';
import type { Turn } from '../../turn.js';

export function endTurn(turn: Turn): BattleStatus {
  const { state } = turn;

  state.turn++;

  if (!hasCombatantsLeft(state.opponentSide)) {
    turn.log(BattleLogKind.Result, 'You won!');

    return BattleStatus.Won;
  }

  if (!hasCombatantsLeft(state.playerSide)) {
    turn.log(BattleLogKind.Result, 'You lost...');

    return BattleStatus.Lost;
  }

  state.isAwaitingSendOut = isFainted(turn.active(Side.Player));

  return BattleStatus.Ongoing;
}
