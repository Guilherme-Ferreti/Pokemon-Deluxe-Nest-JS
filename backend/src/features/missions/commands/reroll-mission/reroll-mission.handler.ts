import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { todayInUtc } from '../../../../common/utils/day.js';
import { random } from '../../../../common/utils/random.js';
import { userMissions } from '../../../../database/schemas/user-missions.schema.js';
import { users } from '../../../../database/schemas/users.schema.js';
import type { Database, Transaction } from '../../../../database/types.js';
import { DAILY_MISSION_TEMPLATES } from '../../content/daily-mission-templates.js';
import { MissionNotRerollableException } from '../../exceptions/mission-not-rerollable.exception.js';
import { RerollAlreadyUsedException } from '../../exceptions/reroll-already-used.exception.js';
import { rollReplacement } from '../../mechanics/daily-mission-roll.js';
import { MissionsService } from '../../services/missions.service.js';
import { RerollMissionCommand } from './reroll-mission.command.js';

@CommandHandler(RerollMissionCommand)
export class RerollMissionHandler implements ICommandHandler<RerollMissionCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly missionsService: MissionsService,
  ) {}

  async execute({ userId, missionId }: RerollMissionCommand) {
    const today = todayInUtc();

    return this.db.transaction(async (tx) => {
      const { difficulty, goal, date, completedAt } =
        await this.missionsService.lockMission(tx, userId, missionId);

      // Only the dailies have a difficulty.
      if (!difficulty || date !== today || completedAt) {
        throw new MissionNotRerollableException();
      }

      await this.useReroll(tx, userId, today);

      const replacement = rollReplacement(
        DAILY_MISSION_TEMPLATES,
        { difficulty, goal },
        random,
      );

      await tx
        .update(userMissions)
        .set({ ...replacement, progress: 0 })
        .where(eq(userMissions.id, missionId));

      return { description: replacement.description };
    });
  }

  private async useReroll(tx: Transaction, userId: string, today: string) {
    const [{ lastRerollOn }] = await tx
      .select({ lastRerollOn: users.lastRerollOn })
      .from(users)
      .where(eq(users.id, userId));

    if (lastRerollOn === today) throw new RerollAlreadyUsedException();

    await tx
      .update(users)
      .set({ lastRerollOn: today })
      .where(eq(users.id, userId));
  }
}
