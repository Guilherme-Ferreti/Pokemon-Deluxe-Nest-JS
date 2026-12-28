import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { BattleStatus } from '../../../common/types/battle-status.enum.js';
import { BattleType } from '../../../common/types/battle-type.enum.js';
import { TowerRunStatus } from '../../../common/types/tower-run-status.enum.js';
import gameConfig from '../../../config/game.config.js';
import type { Battle } from '../../../database/schemas/battles.schema.js';
import { towerRuns } from '../../../database/schemas/tower-runs.schema.js';
import type { Database } from '../../../database/types.js';
import { describeFloor } from '../mechanics/tower-floor.js';

@Injectable()
export class BattleTowerDetailsService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  async getTowerRun({
    id,
    type,
    status,
  }: Pick<Battle, 'id' | 'type' | 'status'>) {
    if (type !== BattleType.BattleTower) return null;

    const run = await this.findRun(id);

    if (!run) return null;

    const { topFloor } = this.game.battleTower;
    const isWon = status === BattleStatus.Won;
    const floor = isWon ? run.floor - 1 : run.floor;
    const { isCheckpoint, battlePoints } = describeFloor(floor, this.game);

    return {
      floor,
      topFloor,
      isActive: run.status === TowerRunStatus.Active,
      hasBattleEndedRun:
        status !== BattleStatus.Ongoing && (!isWon || floor === topFloor),
      isCheckpointCleared: isWon && isCheckpoint,
      floorBattlePoints: battlePoints,
      floorsClimbed: run.floor - 1,
      battlePointsEarned: run.battlePointsEarned,
      nextCheckpoint: describeFloor(run.floor, this.game).nextCheckpoint,
      isNewBest: run.isNewBest,
    };
  }

  private async findRun(battleId: string) {
    const [run] = await this.db
      .select({
        status: towerRuns.status,
        floor: towerRuns.floor,
        battlePointsEarned: towerRuns.battlePointsEarned,
        isNewBest: towerRuns.isNewBest,
      })
      .from(towerRuns)
      .where(eq(towerRuns.battleId, battleId));

    return run;
  }
}
