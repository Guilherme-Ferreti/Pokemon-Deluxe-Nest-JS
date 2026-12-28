import { Ailment } from '../../../../../common/types/ailment.enum.js';
import { BattleLogKind } from '../../../../../common/types/battle-log-kind.enum.js';
import { canInflict, rollAilmentTurns } from '../../../mechanics/ailments.js';
import type { InflictableAilment } from '../../../mechanics/move-roll.js';
import { ActionOutcome } from '../../../types/action-outcome.enum.js';
import type { TurnAction } from '../../turn-action.js';

const INFLICTED_TEXTS: Record<InflictableAilment, string> = {
  [Ailment.Burn]: 'was burned!',
  [Ailment.Poison]: 'was poisoned!',
  [Ailment.Paralysis]: 'is paralyzed! It may be unable to move!',
  [Ailment.Sleep]: 'fell asleep!',
  [Ailment.Freeze]: 'was frozen solid!',
  [Ailment.Confusion]: 'became confused!',
};

export function inflictAilment(action: TurnAction) {
  const { turn, move, defender, moveRoll } = action;
  const { ailment } = moveRoll;

  if (!ailment) return;

  if (canInflict(ailment, defender)) {
    inflict(action, ailment);

    return;
  }

  if (move.power !== null) return;

  turn.log(BattleLogKind.Detail, 'But it failed!');

  return ActionOutcome.NoEffect;
}

function inflict(
  { turn, defender, defendingSide }: TurnAction,
  ailment: InflictableAilment,
) {
  const turns = rollAilmentTurns(ailment, turn.rules.battle, turn.random);

  if (ailment === Ailment.Confusion) {
    defender.confusionTurnsLeft = turns;
  } else {
    defender.ailment = ailment;
    defender.ailmentTurnsLeft = turns;
  }

  turn.log(
    BattleLogKind.Detail,
    `${turn.nameOf(defendingSide)} ${INFLICTED_TEXTS[ailment]}`,
  );
}
