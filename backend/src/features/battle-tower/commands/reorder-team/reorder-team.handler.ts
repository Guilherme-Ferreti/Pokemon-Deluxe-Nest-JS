import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { towerRuns } from '../../../../database/schemas/tower-runs.schema.js';
import type { Database } from '../../../../database/types.js';
import { TowerTeamMismatchException } from '../../exceptions/tower-team-mismatch.exception.js';
import { BattleTowerService } from '../../services/battle-tower.service.js';
import { ReorderTeamCommand } from './reorder-team.command.js';

@CommandHandler(ReorderTeamCommand)
export class ReorderTeamHandler implements ICommandHandler<ReorderTeamCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly battleTowerService: BattleTowerService,
  ) {}

  async execute({ userId, pokemonIds }: ReorderTeamCommand) {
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
