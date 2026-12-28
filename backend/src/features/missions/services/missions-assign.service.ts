import { Injectable } from '@nestjs/common';
import { and, eq, or } from 'drizzle-orm';
import { MissionKind } from '../../../common/types/mission-kind.enum.js';
import { random } from '../../../common/utils/random.js';
import { userMissions } from '../../../database/schemas/user-missions.schema.js';
import type { Transaction } from '../../../database/types.js';
import { PokemonService } from '../../pokemon/services/pokemon.service.js';
import { type Achievement, ACHIEVEMENTS } from '../content/achievements.js';
import { DAILY_MISSION_TEMPLATES } from '../content/daily-mission-templates.js';
import { rollDailyMissions } from '../mechanics/daily-mission-roll.js';
import { MissionsStandingService } from './missions-standing.service.js';

/** Missions only change while their player is locked. */
@Injectable()
export class MissionsAssignService {
  constructor(
    private readonly pokemonService: PokemonService,
    private readonly missionsStandingService: MissionsStandingService,
  ) {}

  /** Locks the player and gives them today's dailies and any new achievement. */
  async assignMissions(tx: Transaction, userId: string, today: string) {
    await this.pokemonService.lockOwner(tx, userId);

    const assigned = await this.listAssigned(tx, userId, today);
    const missing = ACHIEVEMENTS.filter(
      ({ slug }) =>
        !assigned.some(({ achievementSlug }) => achievementSlug === slug),
    );

    if (missing.length > 0) await this.assignAchievements(tx, userId, missing);

    if (!assigned.some(({ kind }) => kind === MissionKind.Daily)) {
      await this.assignDailies(tx, userId, today);
    }
  }

  private listAssigned(tx: Transaction, userId: string, today: string) {
    return tx
      .select({
        kind: userMissions.kind,
        achievementSlug: userMissions.achievementSlug,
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
          ),
        ),
      );
  }

  private async assignAchievements(
    tx: Transaction,
    userId: string,
    achievements: Achievement[],
  ) {
    const standing = await this.missionsStandingService.getStanding(tx, userId);

    await tx.insert(userMissions).values(
      achievements.map(({ slug, name, goal, target, reward }) => {
        const progress = Math.min(standing[goal] ?? 0, target);

        return {
          userId,
          kind: MissionKind.Achievement,
          achievementSlug: slug,
          description: name,
          goal,
          target,
          progress,
          reward,
          completedAt: progress === target ? new Date() : null,
        };
      }),
    );
  }

  private async assignDailies(tx: Transaction, userId: string, today: string) {
    await tx.insert(userMissions).values(
      rollDailyMissions(DAILY_MISSION_TEMPLATES, random).map((mission) => ({
        ...mission,
        userId,
        kind: MissionKind.Daily,
        date: today,
      })),
    );
  }
}
