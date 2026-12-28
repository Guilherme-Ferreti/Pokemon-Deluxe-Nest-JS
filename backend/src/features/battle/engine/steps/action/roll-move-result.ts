import { BattleLogKind } from '../../../../../common/types/battle-log-kind.enum.js';
import { rollMove } from '../../../mechanics/move-roll.js';
import { ActionOutcome } from '../../../types/action-outcome.enum.js';
import type { TurnAction } from '../../turn-action.js';

export function rollMoveResult(action: TurnAction) {
  const { turn, move } = action;

  action.moveRoll = rollMove(move, turn.rules.battle, turn.random);

  if (action.moveRoll.hasHit) return;

  turn.log(BattleLogKind.Detail, 'It missed...');

  return ActionOutcome.Missed;
}
