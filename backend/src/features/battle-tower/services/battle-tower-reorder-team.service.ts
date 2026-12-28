import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { towerRuns } from '../../../database/schemas/tower-runs.schema.js';
import type { Database } from '../../../database/types.js';
import { TowerTeamMismatchException } from '../exceptions/tower-team-mismatch.exception.js';
import { BattleTowerService } from './battle-tower.service.js';

@Injectable()
export class BattleTowerReorderTeamService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly battleTowerService: BattleTowerService,
  ) {}

  async reorderTeam(userId: string, pokemonIds: string[]) {
    await this.db.transaction(async (tx) => {
      const run = await this.battleTowerService.lockActiveRunOutsideBattle(
        tx,
        userId,
      );

      const team = pokemonIds.map((pokemonId) => {
        const member = run.team.find((one) => one.pokemonId === pokemonId);

        if (!member) throw new TowerTeamMismatchException();

        return member;
      });

      await tx.update(towerRuns).set({ team }).where(eq(towerRuns.id, run.id));
    });
  }
}
