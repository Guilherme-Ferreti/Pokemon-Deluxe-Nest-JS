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
import { BattleOngoingService } from '../../../battle/services/battle-ongoing.service.js';
import { GetRegionQuery } from './get-region.query.js';

@QueryHandler(GetRegionQuery)
export class GetRegionHandler implements IQueryHandler<GetRegionQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly battleOngoingService: BattleOngoingService,
  ) {}

  async execute({ userId, region }: GetRegionQuery) {
    const [leaders, members, beatenIds, activeRun, party, isBattleOngoing] =
      await Promise.all([
        this.listLeaders(region),
        this.listEliteFour(region),
        this.listBeatenTrainerIds(userId, region),
        this.findActiveRun(userId),
        this.listParty(userId),
        this.battleOngoingService.isBattleOngoing(this.db, userId),
      ]);

    return {
      region,
      gyms: leaders.map((leader) => ({
        ...leader,
        isWon: beatenIds.has(leader.id),
      })),
      eliteFour: {
        members: members.toSorted((a, b) => stageOf(a) - stageOf(b)),
        isChampionBeaten: members.some(
          ({ id, role }) => role === TrainerRole.Champion && beatenIds.has(id),
        ),
        championPrize: this.game.trainers.championPrize,
        activeRun,
      },
      party,
      isBattleOngoing,
    };
  }

  private listLeaders(region: Region) {
    return this.db.query.trainers.findMany({
      columns: {
        id: true,
        name: true,
        trainerClass: true,
        sprite: true,
        badgeName: true,
        gymType: true,
        position: true,
        payout: true,
      },
      with: {
        team: {
          columns: { id: true, level: true, isShiny: true },
          with: { species: { columns: { name: true, portraits: true } } },
          orderBy: { position: 'asc' },
        },
      },
      where: { region, role: TrainerRole.GymLeader },
      orderBy: { position: 'asc' },
    });
  }

  private listEliteFour(region: Region) {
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

  private async listBeatenTrainerIds(userId: string, region: Region) {
    const beaten = await this.db
      .select({ id: trainers.id })
      .from(trainerVictories)
      .innerJoin(trainers, eq(trainers.id, trainerVictories.trainerId))
      .where(
        and(eq(trainerVictories.userId, userId), eq(trainers.region, region)),
      );

    return new Set(beaten.map(({ id }) => id));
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

  private listParty(userId: string) {
    return this.db.query.pokemon.findMany({
      columns: { id: true, gender: true, level: true, isShiny: true },
      with: { species: { columns: { name: true, portraits: true } } },
      where: { userId, inParty: true },
      orderBy: { partyPosition: 'asc' },
    });
  }
}
