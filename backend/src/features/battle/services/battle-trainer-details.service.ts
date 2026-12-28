import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, count, eq, inArray } from 'drizzle-orm';
import { BattleStatus } from '../../../common/types/battle-status.enum.js';
import { BattleType } from '../../../common/types/battle-type.enum.js';
import type { Region } from '../../../common/types/region.enum.js';
import { TrainerRole } from '../../../common/types/trainer-role.enum.js';
import type { Battle } from '../../../database/schemas/battles.schema.js';
import { eliteFourRuns } from '../../../database/schemas/elite-four-runs.schema.js';
import { trainerVictories } from '../../../database/schemas/trainer-victories.schema.js';
import { trainers } from '../../../database/schemas/trainers.schema.js';
import type { Database } from '../../../database/types.js';
import { describeSteps, stageOf } from '../mechanics/elite-four.js';

type ShownBattle = Pick<Battle, 'id' | 'type' | 'status' | 'state'>;

type LoadedTrainer = NonNullable<
  Awaited<ReturnType<BattleTrainerDetailsService['findTrainer']>>
>;

@Injectable()
export class BattleTrainerDetailsService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async getTrainerDetails(userId: string, battle: ShownBattle) {
    const { trainer } = battle.state;
    const loaded = trainer?.id ? await this.findTrainer(trainer.id) : null;

    const isLeaderOrMember =
      battle.type === BattleType.Gym || battle.type === BattleType.EliteFour;

    return {
      trainer: trainer && {
        name: trainer.name,
        shortName: isLeaderOrMember && loaded ? loaded.name : trainer.name,
      },
      gym:
        battle.type === BattleType.Gym && loaded
          ? await this.describeGym(userId, battle, loaded)
          : null,
      eliteFourRun:
        battle.type === BattleType.EliteFour && loaded
          ? await this.describeEliteFourRun(battle, loaded)
          : null,
    };
  }

  private async findTrainer(trainerId: string) {
    const [trainer] = await this.db
      .select({
        id: trainers.id,
        name: trainers.name,
        role: trainers.role,
        region: trainers.region,
        position: trainers.position,
        gymType: trainers.gymType,
        badgeName: trainers.badgeName,
      })
      .from(trainers)
      .where(eq(trainers.id, trainerId));

    return trainer ?? null;
  }

  private async describeGym(
    userId: string,
    { status }: ShownBattle,
    { id, region, position, gymType, badgeName }: LoadedTrainer,
  ) {
    if (!region) return null;

    return {
      region,
      position,
      type: gymType,
      badge:
        status === BattleStatus.Won && badgeName
          ? {
              name: badgeName,
              ...(await this.countBadges(userId, region)),
              isNew: (await this.countWins(userId, id)) === 1,
            }
          : null,
    };
  }

  private async countBadges(userId: string, region: Region) {
    const [counts] = await this.db
      .select({
        totalCount: count(),
        earnedCount: count(trainerVictories.id),
      })
      .from(trainers)
      .leftJoin(
        trainerVictories,
        and(
          eq(trainerVictories.trainerId, trainers.id),
          eq(trainerVictories.userId, userId),
        ),
      )
      .where(
        and(
          eq(trainers.region, region),
          eq(trainers.role, TrainerRole.GymLeader),
        ),
      );

    return counts;
  }

  private async countWins(userId: string, trainerId: string) {
    const [victory] = await this.db
      .select({ wins: trainerVictories.wins })
      .from(trainerVictories)
      .where(
        and(
          eq(trainerVictories.userId, userId),
          eq(trainerVictories.trainerId, trainerId),
        ),
      );

    return victory?.wins ?? 0;
  }

  private async describeEliteFourRun(
    { id }: ShownBattle,
    opponent: LoadedTrainer,
  ) {
    const [run] = await this.db
      .select({
        region: eliteFourRuns.region,
        status: eliteFourRuns.status,
        stage: eliteFourRuns.stage,
        championPrize: eliteFourRuns.championPrize,
      })
      .from(eliteFourRuns)
      .where(eq(eliteFourRuns.battleId, id));

    if (!run) return null;

    return {
      region: run.region,
      status: run.status,
      championPrize: run.championPrize,
      battleNumber: stageOf(opponent),
      steps: describeSteps(run, await this.listOpponents(run.region)),
    };
  }

  private listOpponents(region: Region) {
    return this.db
      .select({
        name: trainers.name,
        role: trainers.role,
        position: trainers.position,
      })
      .from(trainers)
      .where(
        and(
          eq(trainers.region, region),
          inArray(trainers.role, [TrainerRole.EliteFour, TrainerRole.Champion]),
        ),
      )
      .orderBy(asc(trainers.position));
  }
}
