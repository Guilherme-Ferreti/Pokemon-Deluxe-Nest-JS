import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, isNotNull, isNull, ne, or } from 'drizzle-orm';
import { MissionKind } from '../../../../common/types/mission-kind.enum.js';
import { todayInUtc } from '../../../../common/utils/day.js';
import { userMissions } from '../../../../database/schemas/user-missions.schema.js';
import type { Database } from '../../../../database/types.js';
import { MissionsAssignService } from '../../services/missions-assign.service.js';
import { CountClaimableQuery } from './count-claimable.query.js';

@QueryHandler(CountClaimableQuery)
export class CountClaimableHandler implements IQueryHandler<CountClaimableQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly missionsAssignService: MissionsAssignService,
  ) {}

  /** Achievements can already be reached when they are assigned. */
  async execute({ userId }: CountClaimableQuery) {
    const today = todayInUtc();

    await this.db.transaction((tx) =>
      this.missionsAssignService.assignMissions(tx, userId, today),
    );

    const count = await this.db.$count(
      userMissions,
      and(
        eq(userMissions.userId, userId),
        isNotNull(userMissions.completedAt),
        isNull(userMissions.claimedAt),
        or(
          ne(userMissions.kind, MissionKind.Daily),
          eq(userMissions.date, today),
        ),
      ),
    );

    return { count };
  }
}
