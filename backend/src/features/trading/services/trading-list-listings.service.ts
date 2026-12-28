import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import {
  and,
  arrayContains,
  asc,
  count,
  desc,
  eq,
  gt,
  gte,
  ilike,
} from 'drizzle-orm';
import { ListingStatus } from '../../../common/types/listing-status.enum.js';
import {
  buildPaginationData,
  paginationOffset,
} from '../../../common/utils/pagination.js';
import gameConfig from '../../../config/game.config.js';
import { pokemon } from '../../../database/schemas/pokemon.schema.js';
import { species } from '../../../database/schemas/species.schema.js';
import { tradeListings } from '../../../database/schemas/trade-listings.schema.js';
import type { Database } from '../../../database/types.js';
import {
  countPendingOffers,
  POKEMON_DETAILS,
  withStats,
} from '../queries/trade-queries.js';
import type { ListListingsQuery } from '../schemas/list-listings-query.schema.js';

@Injectable()
export class TradingListListingsService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  async listListings(query: ListListingsQuery) {
    const perPage = this.game.trading.marketPageSize;
    const where = this.buildFilters(query);

    const [ids, [{ total }]] = await Promise.all([
      this.db
        .select({ id: tradeListings.id })
        .from(tradeListings)
        .innerJoin(pokemon, eq(pokemon.id, tradeListings.pokemonId))
        .innerJoin(species, eq(species.id, pokemon.speciesId))
        .where(where)
        .orderBy(desc(tradeListings.createdAt), asc(tradeListings.id))
        .limit(perPage)
        .offset(paginationOffset({ page: query.page, perPage })),
      this.db
        .select({ total: count() })
        .from(tradeListings)
        .innerJoin(pokemon, eq(pokemon.id, tradeListings.pokemonId))
        .innerJoin(species, eq(species.id, pokemon.speciesId))
        .where(where),
    ]);

    return buildPaginationData({
      page: query.page,
      perPage,
      total,
      rows: await this.findListings(ids.map(({ id }) => id)),
    });
  }

  private buildFilters(query: ListListingsQuery) {
    return and(
      eq(tradeListings.status, ListingStatus.Open),
      gt(tradeListings.expiresAt, new Date()),
      query.search ? ilike(species.name, `%${query.search}%`) : undefined,
      query.types?.length
        ? arrayContains(species.types, query.types)
        : undefined,
      query.isShiny ? eq(pokemon.isShiny, true) : undefined,
      query.minBoost ? gte(pokemon.boost, query.minBoost) : undefined,
      query.minLevel ? gte(pokemon.level, query.minLevel) : undefined,
    );
  }

  private async findListings(ids: string[]) {
    if (ids.length === 0) return [];

    const listings = await this.db.query.tradeListings.findMany({
      columns: { id: true, expiresAt: true },
      with: {
        user: { columns: { name: true } },
        pokemon: POKEMON_DETAILS,
      },
      extras: { pendingOfferCount: ({ id }) => countPendingOffers(id) },
      where: { id: { in: ids } },
      orderBy: { createdAt: 'desc', id: 'asc' },
    });

    return listings.map((listing) => ({
      ...listing,
      pokemon: withStats(listing.pokemon, this.game.pokemon),
    }));
  }
}
