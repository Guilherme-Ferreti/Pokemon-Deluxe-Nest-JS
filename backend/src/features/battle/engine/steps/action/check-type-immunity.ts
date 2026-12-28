import { BattleLogKind } from '../../../../../common/types/battle-log-kind.enum.js';
import { typeMultiplier } from '../../../../pokemon/mechanics/type-effectiveness.js';
import { ActionOutcome } from '../../../types/action-outcome.enum.js';
import type { TurnAction } from '../../turn-action.js';

export function checkTypeImmunity({
  turn,
  move,
  defender,
  defendingSide,
}: TurnAction) {
  if (typeMultiplier(move.type, defender.types) > 0) return;

  turn.log(
    BattleLogKind.Detail,
    `It doesn't affect ${turn.nameOf(defendingSide, 'middle')}...`,
  );

  return ActionOutcome.NoEffect;
}
