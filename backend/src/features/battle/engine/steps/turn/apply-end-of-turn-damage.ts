import { Ailment } from '../../../../../common/types/ailment.enum.js';
import { BattleLogKind } from '../../../../../common/types/battle-log-kind.enum.js';
import { hasCombatantsLeft, isFainted } from '../../../mechanics/combatants.js';
import { endOfTurnDamage } from '../../../mechanics/damage.js';
import type { Side } from '../../../types/side.enum.js';
import type { Turn } from '../../turn.js';

export function applyEndOfTurnDamage(turn: Turn) {
  const { playerSide, opponentSide } = turn.state;

  for (const side of turn.order) {
    if (!hasCombatantsLeft(playerSide) || !hasCombatantsLeft(opponentSide)) {
      return;
    }

    hurtByAilment(turn, side);
  }
}

function hurtByAilment(turn: Turn, side: Side) {
  const combatant = turn.active(side);
  const damage = endOfTurnDamage(combatant, turn.rules);

  if (isFainted(combatant) || damage === 0) return;

  const cause = combatant.ailment === Ailment.Burn ? 'its burn' : 'poison';
  const hpLost = turn.damage(side, damage);

  turn.log(BattleLogKind.Detail, `${turn.nameOf(side)} is hurt by ${cause}!`);
  turn.logDamage(hpLost);
  turn.logIfFainted(side);
}
