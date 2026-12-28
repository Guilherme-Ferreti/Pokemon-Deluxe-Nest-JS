import { BattleLogKind } from '../../../../../common/types/battle-log-kind.enum.js';
import { isFainted } from '../../../mechanics/combatants.js';
import type { TurnAction } from '../../turn-action.js';

export function snapOutOfConfusion({
  turn,
  side,
  attacker,
  isConfused,
}: TurnAction) {
  if (!isConfused || attacker.confusionTurnsLeft > 0 || isFainted(attacker)) {
    return;
  }

  turn.log(
    BattleLogKind.Event,
    `${turn.nameOf(side)} snapped out of its confusion!`,
  );
}
