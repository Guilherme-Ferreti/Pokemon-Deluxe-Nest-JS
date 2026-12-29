import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq } from 'drizzle-orm';
import type { Region } from '../../../../common/types/region.enum.js';
import { TrainerRole } from '../../../../common/types/trainer-role.enum.js';
import { trainerVictories } from '../../../../database/schemas/trainer-victories.schema.js';
import { trainers } from '../../../../database/schemas/trainers.schema.js';
import type { Database } from '../../../../database/types.js';
import { OngoingBattleService } from '../../../battle/services/ongoing-battle.service.js';
import { GetRegionQuery } from './get-region.query.js';

@QueryHandler(GetRegionQuery)
export class GetRegionHandler implements IQueryHandler<GetRegionQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly ongoingBattleService: OngoingBattleService,
  ) {}

  async execute({ userId, region }: GetRegionQuery) {
    const [leaders, beatenIds, party, isBattleOngoing] = await Promise.all([
      this.listLeaders(region),
      this.listBeatenTrainerIds(userId, region),
      this.listParty(userId),
      this.ongoingBattleService.isBattleOngoing(this.db, userId),
    ]);

    return {
      region,
      gyms: leaders.map((leader) => ({
        ...leader,
        isWon: beatenIds.has(leader.id),
      })),
      party,
      isBattleOngoing,
    };
  }

  private listLeaders(region: Region) {
    return this.db.query.trainers.findMany({
      columns: {
        id: true,
        name: true,
        trainerClass: true,
        sprite: true,
        badgeName: true,
        gymType: true,
        position: true,
        payout: true,
      },
      with: {
        team: {
          columns: { id: true, level: true, isShiny: true },
          with: { species: { columns: { name: true, portraits: true } } },
          orderBy: { position: 'asc' },
        },
      },
      where: { region, role: TrainerRole.GymLeader },
      orderBy: { position: 'asc' },
    });
  }

  private async listBeatenTrainerIds(userId: string, region: Region) {
    const beaten = await this.db
      .select({ id: trainers.id })
      .from(trainerVictories)
      .innerJoin(trainers, eq(trainers.id, trainerVictories.trainerId))
      .where(
        and(eq(trainerVictories.userId, userId), eq(trainers.region, region)),
      );

    return new Set(beaten.map(({ id }) => id));
  }

  private listParty(userId: string) {
    return this.db.query.pokemon.findMany({
      columns: { id: true, gender: true, level: true, isShiny: true },
      with: { species: { columns: { name: true, portraits: true } } },
      where: { userId, inParty: true },
      orderBy: { partyPosition: 'asc' },
    });
  }
}
