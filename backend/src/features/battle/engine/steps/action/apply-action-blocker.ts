import { BattleLogKind } from '../../../../../common/types/battle-log-kind.enum.js';
import { confusionDamage } from '../../../mechanics/damage.js';
import { ActionBlocker } from '../../../types/action-blocker.enum.js';
import { ActionOutcome } from '../../../types/action-outcome.enum.js';
import type { TurnAction } from '../../turn-action.js';

export function applyActionBlocker({
  turn,
  side,
  attacker,
  blocker,
}: TurnAction) {
  if (!blocker) return;

  const name = turn.nameOf(side);

  const texts: Record<ActionBlocker, string> = {
    [ActionBlocker.Frozen]: `${name} is frozen solid!`,
    [ActionBlocker.Asleep]: `${name} is fast asleep.`,
    [ActionBlocker.HurtItselfInConfusion]: 'It hurt itself in its confusion!',
    [ActionBlocker.Paralyzed]: `${name} is paralyzed! It can't move!`,
  };

  turn.log(BattleLogKind.Event, texts[blocker]);

  if (blocker === ActionBlocker.Asleep) attacker.ailmentTurnsLeft--;

  if (blocker === ActionBlocker.HurtItselfInConfusion) {
    turn.logDamage(turn.damage(side, confusionDamage(attacker, turn.rules)));
    turn.logIfFainted(side);
  }

  return ActionOutcome.Blocked;
}
