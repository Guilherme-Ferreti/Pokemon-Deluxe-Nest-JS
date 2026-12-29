import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, eq, sql } from 'drizzle-orm';
import type { MissionDifficulty } from '../../../../common/types/mission-difficulty.enum.js';
import { MissionKind } from '../../../../common/types/mission-kind.enum.js';
import { addDays, todayInUtc } from '../../../../common/utils/day.js';
import { userMissions } from '../../../../database/schemas/user-missions.schema.js';
import type { Database } from '../../../../database/types.js';
import { currentStreak } from '../../mechanics/mission-streak.js';
import { AssignMissionsService } from '../../services/assign-missions.service.js';
import { GetDailiesQuery } from './get-dailies.query.js';

@QueryHandler(GetDailiesQuery)
export class GetDailiesHandler implements IQueryHandler<GetDailiesQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly assignMissionsService: AssignMissionsService,
  ) {}

  async execute({ user }: GetDailiesQuery) {
    const today = todayInUtc();

    await this.db.transaction((tx) =>
      this.assignMissionsService.assignMissions(tx, user.id, today),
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
        // Never null: every daily has a difficulty.
        difficulty: sql<MissionDifficulty>`${userMissions.difficulty}`,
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
