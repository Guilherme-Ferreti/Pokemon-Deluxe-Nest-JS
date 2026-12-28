import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { userMissions } from '../../../database/schemas/user-missions.schema.js';
import { users } from '../../../database/schemas/users.schema.js';
import type { Database } from '../../../database/types.js';
import { MissionNotClaimableException } from '../exceptions/mission-not-claimable.exception.js';
import type { ClaimMissionInput } from '../schemas/claim-mission-input.schema.js';
import { MissionsRewardService } from './missions-reward.service.js';
import { MissionsService } from './missions.service.js';

@Injectable()
export class MissionsClaimService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly missionsService: MissionsService,
    private readonly missionsRewardService: MissionsRewardService,
  ) {}

  async claimMission(
    userId: string,
    missionId: string,
    { acceptOverflow }: ClaimMissionInput,
  ) {
    return this.db.transaction(async (tx) => {
      const mission = await this.missionsService.lockMission(
        tx,
        userId,
        missionId,
      );

      if (!mission.completedAt || mission.claimedAt) {
        throw new MissionNotClaimableException(mission.claimedAt !== null);
      }

      const reward = await this.missionsRewardService.giveReward(
        tx,
        userId,
        mission.reward,
        acceptOverflow,
      );

      await tx
        .update(userMissions)
        .set({ claimedAt: new Date() })
        .where(eq(userMissions.id, missionId));

      const [{ money }] = await tx
        .select({ money: users.money })
        .from(users)
        .where(eq(users.id, userId));

      return { money, reward };
    });
  }
}
