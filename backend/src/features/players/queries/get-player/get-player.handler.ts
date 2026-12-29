import { NotFoundException } from '@nestjs/common';
import { QueryBus, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import {
  and,
  asc,
  count,
  countDistinct,
  eq,
  isNotNull,
  sql,
} from 'drizzle-orm';
import { pokemon } from '../../../../database/schemas/pokemon.schema.js';
import { species } from '../../../../database/schemas/species.schema.js';
import { trainerVictories } from '../../../../database/schemas/trainer-victories.schema.js';
import { trainers } from '../../../../database/schemas/trainers.schema.js';
import type { Database } from '../../../../database/types.js';
import { ListPlayerListingsQuery } from '../../../trading/queries/list-player-listings/list-player-listings.query.js';
import { describeRegionProgress } from '../../mechanics/region-progress.js';
import { GetPlayerQuery } from './get-player.query.js';

@QueryHandler(GetPlayerQuery)
export class GetPlayerHandler implements IQueryHandler<GetPlayerQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly queryBus: QueryBus,
  ) {}

  async execute({ viewerId, username }: GetPlayerQuery) {
    const player = await this.findPlayer(username);

    if (!player) throw new NotFoundException('Player not found.');

    const [pokemonCounts, speciesCount, regionTrainers, listings] =
      await Promise.all([
        this.countPokemon(player.id),
        this.db.$count(species),
        this.listRegionTrainers(player.id),
        this.queryBus.execute(new ListPlayerListingsQuery(player.id)),
      ]);

    return {
      ...player,
      ...pokemonCounts,
      speciesCount,
      isOwnProfile: player.id === viewerId,
      regions: describeRegionProgress(regionTrainers),
      listings,
    };
  }

  private findPlayer(username: string) {
    return this.db.query.users.findFirst({
      columns: {
        id: true,
        username: true,
        createdAt: true,
        bestTowerFloor: true,
      },
      where: { username },
    });
  }

  private async countPokemon(userId: string) {
    const [counts] = await this.db
      .select({
        pokedexCount: countDistinct(pokemon.speciesId),
        shinyCount: count(sql`case when ${pokemon.isShiny} then 1 end`),
      })
      .from(pokemon)
      .where(eq(pokemon.userId, userId));

    return counts;
  }

  private listRegionTrainers(userId: string) {
    return this.db
      .select({
        region: trainers.region,
        role: trainers.role,
        name: trainers.name,
        badgeName: trainers.badgeName,
        isBeaten: sql<boolean>`${trainerVictories.id} is not null`,
      })
      .from(trainers)
      .leftJoin(
        trainerVictories,
        and(
          eq(trainerVictories.trainerId, trainers.id),
          eq(trainerVictories.userId, userId),
        ),
      )
      .where(isNotNull(trainers.region))
      .orderBy(asc(trainers.position));
  }
}
