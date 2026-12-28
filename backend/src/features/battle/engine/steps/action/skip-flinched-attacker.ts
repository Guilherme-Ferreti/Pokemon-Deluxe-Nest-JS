import { BattleLogKind } from '../../../../../common/types/battle-log-kind.enum.js';
import { ActionOutcome } from '../../../types/action-outcome.enum.js';
import type { TurnAction } from '../../turn-action.js';

export function skipFlinchedAttacker({
  turn,
  side,
  defendingSide,
}: TurnAction) {
  if (turn.outcomes[defendingSide] !== ActionOutcome.CausedFlinch) return;

  turn.log(
    BattleLogKind.Event,
    `${turn.nameOf(side)} flinched and couldn't move!`,
  );

  return ActionOutcome.Blocked;
}
