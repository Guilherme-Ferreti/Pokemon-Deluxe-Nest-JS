import { Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, inArray } from 'drizzle-orm';
import { EliteFourRunStatus } from '../../../../common/types/elite-four-run-status.enum.js';
import type { Region } from '../../../../common/types/region.enum.js';
import { TrainerRole } from '../../../../common/types/trainer-role.enum.js';
import gameConfig from '../../../../config/game.config.js';
import { eliteFourRuns } from '../../../../database/schemas/elite-four-runs.schema.js';
import { trainerVictories } from '../../../../database/schemas/trainer-victories.schema.js';
import { trainers } from '../../../../database/schemas/trainers.schema.js';
import type { Database } from '../../../../database/types.js';
import { stageOf } from '../../../battle/mechanics/elite-four.js';
import { GetRegionQuery } from './get-region.query.js';

@QueryHandler(GetRegionQuery)
export class GetRegionHandler implements IQueryHandler<GetRegionQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  async execute({ userId, region }: GetRegionQuery) {
    const [members, isChampionBeaten, activeRun] = await Promise.all([
      this.listMembers(region),
      this.isChampionBeaten(userId, region),
      this.findActiveRun(userId),
    ]);

    return {
      region,
      members: members.toSorted((a, b) => stageOf(a) - stageOf(b)),
      isChampionBeaten,
      championPrize: this.game.trainers.championPrize,
      activeRun,
    };
  }

  private listMembers(region: Region) {
    return this.db
      .select({
        id: trainers.id,
        name: trainers.name,
        trainerClass: trainers.trainerClass,
        sprite: trainers.sprite,
        role: trainers.role,
        position: trainers.position,
      })
      .from(trainers)
      .where(
        and(
          eq(trainers.region, region),
          inArray(trainers.role, [TrainerRole.EliteFour, TrainerRole.Champion]),
        ),
      );
  }

  private async isChampionBeaten(userId: string, region: Region) {
    const victories = await this.db
      .select({ id: trainerVictories.id })
      .from(trainerVictories)
      .innerJoin(trainers, eq(trainers.id, trainerVictories.trainerId))
      .where(
        and(
          eq(trainerVictories.userId, userId),
          eq(trainers.region, region),
          eq(trainers.role, TrainerRole.Champion),
        ),
      )
      .limit(1);

    return victories.length > 0;
  }

  private async findActiveRun(userId: string) {
    const [run] = await this.db
      .select({ region: eliteFourRuns.region, stage: eliteFourRuns.stage })
      .from(eliteFourRuns)
      .where(
        and(
          eq(eliteFourRuns.userId, userId),
          eq(eliteFourRuns.status, EliteFourRunStatus.Active),
        ),
      );

    return run ?? null;
  }
}
