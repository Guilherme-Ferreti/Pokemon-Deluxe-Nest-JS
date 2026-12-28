import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, inArray, isNull, or } from 'drizzle-orm';
import { MissionGoal } from '../../../common/types/mission-goal.enum.js';
import { MissionKind } from '../../../common/types/mission-kind.enum.js';
import { todayInUtc } from '../../../common/utils/day.js';
import gameConfig from '../../../config/game.config.js';
import { userMissions } from '../../../database/schemas/user-missions.schema.js';
import { users } from '../../../database/schemas/users.schema.js';
import type { Database, Transaction } from '../../../database/types.js';
import {
  type MissionAdvance,
  progressAfter,
} from '../mechanics/mission-progress.js';
import { streakAfterFinishing } from '../mechanics/mission-streak.js';
import { MissionsAssignService } from './missions-assign.service.js';

@Injectable()
export class MissionsAdvanceService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly missionsAssignService: MissionsAssignService,
  ) {}

  async advanceMissions(userId: string, advances: MissionAdvance[]) {
    const today = todayInUtc();

    await this.db.transaction(async (tx) => {
      await this.missionsAssignService.assignMissions(tx, userId, today);

      const missions = await this.listOpenMissions(tx, userId, today, advances);
      let hasCompletedDaily = false;

      for (const mission of missions) {
        const progress = advances.reduce(
          (current, advance) =>
            progressAfter({ ...mission, progress: current }, advance),
          mission.progress,
        );

        if (progress === mission.progress) continue;

        const isCompleted = progress === mission.target;

        await tx
          .update(userMissions)
          .set({ progress, completedAt: isCompleted ? new Date() : null })
          .where(eq(userMissions.id, mission.id));

        hasCompletedDaily ||= isCompleted && mission.kind === MissionKind.Daily;
      }

      if (hasCompletedDaily && (await this.areDailiesDone(tx, userId, today))) {
        await this.extendStreak(tx, userId, today);
      }
    });
  }

  private listOpenMissions(
    tx: Transaction,
    userId: string,
    today: string,
    advances: MissionAdvance[],
  ) {
    return tx
      .select({
        id: userMissions.id,
        kind: userMissions.kind,
        goal: userMissions.goal,
        goalParameters: userMissions.goalParameters,
        progress: userMissions.progress,
        target: userMissions.target,
      })
      .from(userMissions)
      .where(
        and(
          eq(userMissions.userId, userId),
          isNull(userMissions.completedAt),
          inArray(
            userMissions.goal,
            advances.map(({ goal }) => goal),
          ),
          or(
            eq(userMissions.kind, MissionKind.Achievement),
            eq(userMissions.date, today),
          ),
        ),
      );
  }

  private async areDailiesDone(tx: Transaction, userId: string, today: string) {
    const unfinished = await tx.$count(
      userMissions,
      and(
        eq(userMissions.userId, userId),
        eq(userMissions.kind, MissionKind.Daily),
        eq(userMissions.date, today),
        isNull(userMissions.completedAt),
      ),
    );

    return unfinished === 0;
  }

  private async extendStreak(tx: Transaction, userId: string, today: string) {
    const [user] = await tx
      .select({
        missionStreak: users.missionStreak,
        streakLastCompletedOn: users.streakLastCompletedOn,
      })
      .from(users)
      .where(eq(users.id, userId));

    const streak = streakAfterFinishing(user, today);
    const { streakBonusEvery, streakBonusReward } = this.game.missions;

    await tx
      .update(users)
      .set({ missionStreak: streak, streakLastCompletedOn: today })
      .where(eq(users.id, userId));

    if (streak % streakBonusEvery !== 0) return;

    await tx.insert(userMissions).values({
      userId,
      kind: MissionKind.StreakBonus,
      date: today,
      description: `${streak}-day streak bonus`,
      goal: MissionGoal.KeepDailyStreak,
      target: streak,
      progress: streak,
      reward: streakBonusReward,
      completedAt: new Date(),
    });
  }
}
