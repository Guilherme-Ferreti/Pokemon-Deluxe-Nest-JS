import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, eq } from 'drizzle-orm';
import { MissionKind } from '../../../common/types/mission-kind.enum.js';
import { addDays, todayInUtc } from '../../../common/utils/day.js';
import { userMissions } from '../../../database/schemas/user-missions.schema.js';
import type { Database } from '../../../database/types.js';
import type { AuthUser } from '../../auth/session-auth.provider.js';
import { currentStreak } from '../mechanics/mission-streak.js';
import { MissionsAssignService } from './missions-assign.service.js';

@Injectable()
export class MissionsGetDailiesService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly missionsAssignService: MissionsAssignService,
  ) {}

  async getDailies(user: AuthUser) {
    const today = todayInUtc();

    await this.db.transaction((tx) =>
      this.missionsAssignService.assignMissions(tx, user.id, today),
    );

    return {
      missions: await this.listDailies(user.id, today),
      resetsAt: new Date(addDays(today, 1)).toISOString(),
      streak: currentStreak(user, today),
    };
  }

  private listDailies(userId: string, today: string) {
    return this.db
      .select({
        id: userMissions.id,
        difficulty: userMissions.difficulty,
        description: userMissions.description,
        progress: userMissions.progress,
        target: userMissions.target,
        completedAt: userMissions.completedAt,
      })
      .from(userMissions)
      .where(
        and(
          eq(userMissions.userId, userId),
          eq(userMissions.kind, MissionKind.Daily),
          eq(userMissions.date, today),
        ),
      )
      .orderBy(asc(userMissions.difficulty));
  }
}
