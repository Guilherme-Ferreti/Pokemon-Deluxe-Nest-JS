import { BattleLogKind } from '../../../../../common/types/battle-log-kind.enum.js';
import { isOncePerBattle } from '../../../mechanics/move-usability.js';
import type { TurnAction } from '../../turn-action.js';

export function announceMove({ turn, side, attacker, move }: TurnAction) {
  turn.log(
    BattleLogKind.Move,
    `${turn.nameOf(side)} used ${move.name}!`,
    move.name,
  );

  if (isOncePerBattle(move)) attacker.usedOncePerBattleMoveIds.push(move.id);
}
