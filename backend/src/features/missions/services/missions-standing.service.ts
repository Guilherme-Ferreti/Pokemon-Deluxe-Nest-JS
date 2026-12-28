import { Injectable } from '@nestjs/common';
import { and, count, eq, max } from 'drizzle-orm';
import { MissionGoal } from '../../../common/types/mission-goal.enum.js';
import { TrainerRole } from '../../../common/types/trainer-role.enum.js';
import { pokemon } from '../../../database/schemas/pokemon.schema.js';
import { trainerVictories } from '../../../database/schemas/trainer-victories.schema.js';
import { trainers } from '../../../database/schemas/trainers.schema.js';
import { users } from '../../../database/schemas/users.schema.js';
import type { Database, Transaction } from '../../../database/types.js';

export type Standing = Partial<Record<MissionGoal, number>>;

/** How far the player already is in the goals that saved data can answer. */
@Injectable()
export class MissionsStandingService {
  async getStanding(
    db: Database | Transaction,
    userId: string,
  ): Promise<Standing> {
    const [best] = await db
      .select({ level: max(pokemon.level), boost: max(pokemon.boost) })
      .from(pokemon)
      .where(eq(pokemon.userId, userId));

    const [{ bestTowerFloor }] = await db
      .select({ bestTowerFloor: users.bestTowerFloor })
      .from(users)
      .where(eq(users.id, userId));

    return {
      [MissionGoal.ReachLevel]: best.level ?? 0,
      [MissionGoal.ReachBoost]: best.boost ?? 0,
      [MissionGoal.ClimbTowerFloors]: bestTowerFloor,
      ...(await this.getTrainerStanding(db, userId)),
    };
  }

  async getTrainerStanding(db: Database | Transaction, userId: string) {
    const badgeCounts = await this.countWinsByRegion(
      db,
      userId,
      TrainerRole.GymLeader,
    );
    const titleCounts = await this.countWinsByRegion(
      db,
      userId,
      TrainerRole.Champion,
    );

    return {
      [MissionGoal.BeatGym]: badgeCounts.reduce((sum, wins) => sum + wins, 0),
      [MissionGoal.EarnRegionBadges]: Math.max(0, ...badgeCounts),
      [MissionGoal.BecomeChampion]: titleCounts.length,
    };
  }

  private async countWinsByRegion(
    db: Database | Transaction,
    userId: string,
    role: TrainerRole,
  ) {
    const regions = await db
      .select({ beaten: count() })
      .from(trainerVictories)
      .innerJoin(trainers, eq(trainers.id, trainerVictories.trainerId))
      .where(and(eq(trainerVictories.userId, userId), eq(trainers.role, role)))
      .groupBy(trainers.region);

    return regions.map(({ beaten }) => beaten);
  }
}
