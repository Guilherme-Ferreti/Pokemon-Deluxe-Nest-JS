import { Ailment } from '../../../../../common/types/ailment.enum.js';
import { BattleLogKind } from '../../../../../common/types/battle-log-kind.enum.js';
import { ActionBlocker } from '../../../types/action-blocker.enum.js';
import type { TurnAction } from '../../turn-action.js';

export function wakeUpOrThawOut(action: TurnAction) {
  const { ailment } = action.attacker;

  if (ailment === Ailment.Freeze && action.blocker !== ActionBlocker.Frozen) {
    recover(action, 'thawed out!');
  }

  if (ailment === Ailment.Sleep && action.blocker !== ActionBlocker.Asleep) {
    recover(action, 'woke up!');
  }
}

function recover({ turn, side, attacker }: TurnAction, text: string) {
  attacker.ailment = null;
  attacker.ailmentTurnsLeft = 0;

  turn.log(BattleLogKind.Detail, `${turn.nameOf(side)} ${text}`);
}
