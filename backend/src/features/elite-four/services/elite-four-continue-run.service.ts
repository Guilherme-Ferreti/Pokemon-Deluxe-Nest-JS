import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../../database/types.js';
import { EliteFourService } from './elite-four.service.js';

@Injectable()
export class EliteFourContinueRunService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly eliteFourService: EliteFourService,
  ) {}

  async continueRun(userId: string) {
    await this.db.transaction(async (tx) => {
      const run = await this.eliteFourService.lockActiveRun(tx, userId);

      await this.eliteFourService.startNextBattle(tx, run);
    });
  }
}
