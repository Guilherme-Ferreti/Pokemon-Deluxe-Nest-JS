import { BattleLogKind } from '../../../../../common/types/battle-log-kind.enum.js';
import { ActionBlocker } from '../../../types/action-blocker.enum.js';
import type { TurnAction } from '../../turn-action.js';

export function checkConfusion(action: TurnAction) {
  const { turn, side, attacker, blocker } = action;

  const isUnaware =
    blocker === ActionBlocker.Frozen || blocker === ActionBlocker.Asleep;

  if (attacker.confusionTurnsLeft === 0 || isUnaware) return;

  action.isConfused = true;
  attacker.confusionTurnsLeft--;

  turn.log(BattleLogKind.Event, `${turn.nameOf(side)} is confused!`);
}
