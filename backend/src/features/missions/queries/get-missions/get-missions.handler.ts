import { Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, eq, isNull, or } from 'drizzle-orm';
import { MissionKind } from '../../../../common/types/mission-kind.enum.js';
import { addDays, todayInUtc } from '../../../../common/utils/day.js';
import gameConfig from '../../../../config/game.config.js';
import { userMissions } from '../../../../database/schemas/user-missions.schema.js';
import type { Database } from '../../../../database/types.js';
import {
  AchievementCategory,
  ACHIEVEMENTS,
} from '../../content/achievements.js';
import { currentStreak } from '../../mechanics/mission-streak.js';
import { MissionsAssignService } from '../../services/missions-assign.service.js';
import { MissionsRewardService } from '../../services/missions-reward.service.js';
import { GetMissionsQuery } from './get-missions.query.js';

type DescribedMission = Awaited<
  ReturnType<GetMissionsHandler['listMissions']>
>[number];

@QueryHandler(GetMissionsQuery)
export class GetMissionsHandler implements IQueryHandler<GetMissionsQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly missionsAssignService: MissionsAssignService,
    private readonly missionsRewardService: MissionsRewardService,
  ) {}

  async execute({ user }: GetMissionsQuery) {
    const today = todayInUtc();

    await this.db.transaction((tx) =>
      this.missionsAssignService.assignMissions(tx, user.id, today),
    );

    const missions = await this.listMissions(user.id, today);
    const listOfKind = (kind: MissionKind) =>
      missions.filter((mission) => mission.kind === kind);

    return {
      dailies: listOfKind(MissionKind.Daily),
      streakBonuses: listOfKind(MissionKind.StreakBonus),
      achievementGroups: this.groupAchievements(
        listOfKind(MissionKind.Achievement),
      ),
      resetsAt: new Date(addDays(today, 1)).toISOString(),
      streak: currentStreak(user, today),
      streakBonusEvery: this.game.missions.streakBonusEvery,
      isRerollUsed: user.lastRerollOn === today,
      maxStack: this.game.inventory.maxStack,
    };
  }

  private async listMissions(userId: string, today: string) {
    const missions = await this.db
      .select({
        id: userMissions.id,
        kind: userMissions.kind,
        achievementSlug: userMissions.achievementSlug,
        difficulty: userMissions.difficulty,
        description: userMissions.description,
        progress: userMissions.progress,
        target: userMissions.target,
        reward: userMissions.reward,
        completedAt: userMissions.completedAt,
        claimedAt: userMissions.claimedAt,
      })
      .from(userMissions)
      .where(
        and(
          eq(userMissions.userId, userId),
          or(
            eq(userMissions.kind, MissionKind.Achievement),
            and(
              eq(userMissions.kind, MissionKind.Daily),
              eq(userMissions.date, today),
            ),
            and(
              eq(userMissions.kind, MissionKind.StreakBonus),
              isNull(userMissions.claimedAt),
            ),
          ),
        ),
      )
      .orderBy(asc(userMissions.difficulty), asc(userMissions.createdAt));

    const rewards = await this.missionsRewardService.describeRewards(
      this.db,
      userId,
      missions.map(({ reward }) => reward),
    );

    return missions.map((mission, index) => ({
      ...mission,
      ...rewards[index],
    }));
  }

  /** In the order they are written, with the claimed ones last. */
  private groupAchievements(missions: DescribedMission[]) {
    return Object.values(AchievementCategory).map((category) => ({
      category,
      achievements: ACHIEVEMENTS.filter((one) => one.category === category)
        .flatMap(
          ({ slug }) =>
            missions.find((mission) => mission.achievementSlug === slug) ?? [],
        )
        .toSorted(
          (a, b) => Number(a.claimedAt !== null) - Number(b.claimedAt !== null),
        ),
    }));
  }
}
