import { Injectable, NotFoundException } from '@nestjs/common';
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
import { pokemon } from '../../../database/schemas/pokemon.schema.js';
import { species } from '../../../database/schemas/species.schema.js';
import { trainerVictories } from '../../../database/schemas/trainer-victories.schema.js';
import { trainers } from '../../../database/schemas/trainers.schema.js';
import type { Database } from '../../../database/types.js';
import { TradingListPlayerListingsService } from '../../trading/services/trading-list-player-listings.service.js';
import { describeRegionProgress } from '../mechanics/region-progress.js';

@Injectable()
export class PlayersGetService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly tradingListPlayerListingsService: TradingListPlayerListingsService,
  ) {}

  async getPlayer(viewerId: string, playerId: string) {
    const player = await this.findPlayer(playerId);

    if (!player) throw new NotFoundException('Player not found.');

    const [pokemonCounts, speciesCount, regionTrainers, listings] =
      await Promise.all([
        this.countPokemon(playerId),
        this.db.$count(species),
        this.listRegionTrainers(playerId),
        this.tradingListPlayerListingsService.listPlayerListings(playerId),
      ]);

    return {
      ...player,
      ...pokemonCounts,
      speciesCount,
      isOwnProfile: playerId === viewerId,
      regions: describeRegionProgress(regionTrainers),
      listings,
    };
  }

  private findPlayer(id: string) {
    return this.db.query.users.findFirst({
      columns: { id: true, name: true, createdAt: true, bestTowerFloor: true },
      where: { id },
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
