import { BattleLogKind } from '../../../../../common/types/battle-log-kind.enum.js';
import { isFainted } from '../../../mechanics/combatants.js';
import { Side } from '../../../types/side.enum.js';
import type { Turn } from '../../turn.js';

export function sendOutNextOpponent(turn: Turn) {
  if (!isFainted(turn.active(Side.Opponent))) return;

  const nextIndex = turn.state.opponentSide.combatants.findIndex(
    (combatant) => !isFainted(combatant),
  );

  if (nextIndex === -1) return;

  turn.sendOut(Side.Opponent, nextIndex);

  turn.log(
    BattleLogKind.Event,
    `${turn.state.trainer?.name ?? 'Your opponent'} sent out ${turn.nameOf(Side.Opponent)}!`,
  );
}
