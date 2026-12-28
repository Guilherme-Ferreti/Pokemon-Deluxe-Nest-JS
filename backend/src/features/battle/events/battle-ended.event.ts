import type { BattleStatus } from '../../../common/types/battle-status.enum.js';
import type { BattleType } from '../../../common/types/battle-type.enum.js';

export class BattleEndedEvent {
  constructor(
    readonly userId: string,
    readonly type: BattleType,
    readonly status: BattleStatus,
  ) {}
}
