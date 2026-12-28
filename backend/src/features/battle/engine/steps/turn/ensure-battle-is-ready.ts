import { BattleStatus } from '../../../../../common/types/battle-status.enum.js';
import { BattleNotReadyForTurnException } from '../../../exceptions/battle-not-ready-for-turn.exception.js';
import type { Turn } from '../../turn.js';

export function ensureBattleIsReady({ battle, state }: Turn) {
  if (battle.status !== BattleStatus.Ongoing || state.isAwaitingSendOut) {
    throw new BattleNotReadyForTurnException();
  }
}
