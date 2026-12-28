import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../../database/types.js';
import { BattleTowerRunService } from '../../battle/services/battle-tower-run.service.js';
import { BattleTowerService } from './battle-tower.service.js';

@Injectable()
export class BattleTowerQuitRunService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly battleTowerService: BattleTowerService,
    private readonly battleTowerRunService: BattleTowerRunService,
  ) {}

  async quitRun(userId: string) {
    await this.db.transaction(async (tx) => {
      const run = await this.battleTowerService.lockActiveRunOutsideBattle(
        tx,
        userId,
      );

      await this.battleTowerRunService.endRun(tx, run);
    });
  }
}
