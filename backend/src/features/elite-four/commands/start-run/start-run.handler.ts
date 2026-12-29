import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, isNull } from 'drizzle-orm';
import type { Region } from '../../../../common/types/region.enum.js';
import { TrainerRole } from '../../../../common/types/trainer-role.enum.js';
import { eliteFourRuns } from '../../../../database/schemas/elite-four-runs.schema.js';
import { trainerVictories } from '../../../../database/schemas/trainer-victories.schema.js';
import { trainers } from '../../../../database/schemas/trainers.schema.js';
import type { Database, Transaction } from '../../../../database/types.js';
import { BadgesMissingException } from '../../exceptions/badges-missing.exception.js';
import { RunAlreadyActiveException } from '../../exceptions/run-already-active.exception.js';
import { EliteFourService } from '../../services/elite-four.service.js';
import { StartRunCommand } from './start-run.command.js';

@CommandHandler(StartRunCommand)
export class StartRunHandler implements ICommandHandler<StartRunCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly eliteFourService: EliteFourService,
  ) {}

  async execute({ userId, region }: StartRunCommand) {
    await this.db.transaction(async (tx) => {
      const activeRun = await this.eliteFourService.lockPlayerAndFindActiveRun(
        tx,
        userId,
      );

      if (activeRun) throw new RunAlreadyActiveException(activeRun.region);

      await this.ensureAllBadgesAreEarned(tx, userId, region);

      const [run] = await tx
        .insert(eliteFourRuns)
        .values({ userId, region })
        .returning();

      await this.eliteFourService.startNextBattle(tx, run);
    });
  }

  private async ensureAllBadgesAreEarned(
    tx: Transaction,
    userId: string,
    region: Region,
  ) {
    const isLeaderOfRegion = and(
      eq(trainers.region, region),
      eq(trainers.role, TrainerRole.GymLeader),
    );

    const leaderCount = await tx.$count(trainers, isLeaderOfRegion);
    const unbeaten = await tx
      .select({ id: trainers.id })
      .from(trainers)
      .leftJoin(
        trainerVictories,
        and(
          eq(trainerVictories.trainerId, trainers.id),
          eq(trainerVictories.userId, userId),
        ),
      )
      .where(and(isLeaderOfRegion, isNull(trainerVictories.id)))
      .limit(1);

    if (leaderCount === 0 || unbeaten.length > 0) {
      throw new BadgesMissingException(region);
    }
  }
}
