import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { userMissions } from '../../../../database/schemas/user-missions.schema.js';
import { users } from '../../../../database/schemas/users.schema.js';
import type { Database } from '../../../../database/types.js';
import { MissionNotClaimableException } from '../../exceptions/mission-not-claimable.exception.js';
import { MissionsRewardService } from '../../services/missions-reward.service.js';
import { MissionsService } from '../../services/missions.service.js';
import { ClaimMissionCommand } from './claim-mission.command.js';

@CommandHandler(ClaimMissionCommand)
export class ClaimMissionHandler implements ICommandHandler<ClaimMissionCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly missionsService: MissionsService,
    private readonly missionsRewardService: MissionsRewardService,
  ) {}

  async execute({
    userId,
    missionId,
    input: { acceptOverflow },
  }: ClaimMissionCommand) {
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
