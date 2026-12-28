import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { BattleStatus } from '../../../common/types/battle-status.enum.js';
import { EliteFourRunStatus } from '../../../common/types/elite-four-run-status.enum.js';
import { battles } from '../../../database/schemas/battles.schema.js';
import { eliteFourRuns } from '../../../database/schemas/elite-four-runs.schema.js';
import type { Database, Transaction } from '../../../database/types.js';
import { RunBattleOngoingException } from '../exceptions/run-battle-ongoing.exception.js';
import { EliteFourService } from './elite-four.service.js';

@Injectable()
export class EliteFourQuitRunService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly eliteFourService: EliteFourService,
  ) {}

  async quitRun(userId: string) {
    await this.db.transaction(async (tx) => {
      const run = await this.eliteFourService.lockActiveRun(tx, userId);

      if (run.battleId) {
        await this.ensureBattleHasEnded(tx, run.battleId);
      }

      await tx
        .update(eliteFourRuns)
        .set({ status: EliteFourRunStatus.Quit })
        .where(eq(eliteFourRuns.id, run.id));
    });
  }

  private async ensureBattleHasEnded(tx: Transaction, battleId: string) {
    const [battle] = await tx
      .select({ status: battles.status })
      .from(battles)
      .where(eq(battles.id, battleId));

    if (battle?.status === BattleStatus.Ongoing) {
      throw new RunBattleOngoingException();
    }
  }
}
