import { BattleLogKind } from '../../../common/types/battle-log-kind.enum.js';
import { BattleStatus } from '../../../common/types/battle-status.enum.js';
import { BattleType } from '../../../common/types/battle-type.enum.js';
import { BattleAlreadyEndedException } from '../exceptions/battle-already-ended.exception.js';
import type { Turn } from './turn.js';

export function forfeit(turn: Turn): BattleStatus {
  const { type, status } = turn.battle;

  if (status !== BattleStatus.Ongoing) throw new BattleAlreadyEndedException();

  turn.log(
    BattleLogKind.Result,
    type === BattleType.Wild
      ? 'You got away safely!'
      : 'You forfeited the battle.',
  );

  return BattleStatus.Forfeited;
}
