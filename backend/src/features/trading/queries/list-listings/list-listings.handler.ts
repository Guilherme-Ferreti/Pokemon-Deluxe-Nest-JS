import { Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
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
import { ListingStatus } from '../../../../common/types/listing-status.enum.js';
import {
  buildPaginationData,
  paginationOffset,
} from '../../../../common/utils/pagination.js';
import gameConfig from '../../../../config/game.config.js';
import { pokemon } from '../../../../database/schemas/pokemon.schema.js';
import { species } from '../../../../database/schemas/species.schema.js';
import { tradeListings } from '../../../../database/schemas/trade-listings.schema.js';
import type { Database } from '../../../../database/types.js';
import { MARKET_LISTING, withStats } from '../../utils/trade-queries.js';
import type { ListListingsFilters } from '../../schemas/filters/list-listings-filters.schema.js';
import { ListListingsQuery } from './list-listings.query.js';

@QueryHandler(ListListingsQuery)
export class ListListingsHandler implements IQueryHandler<ListListingsQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  async execute({ filters }: ListListingsQuery) {
    const perPage = this.game.trading.marketPageSize;
    const where = this.buildFilters(filters);

    const [ids, [{ total }]] = await Promise.all([
      this.db
        .select({ id: tradeListings.id })
        .from(tradeListings)
        .innerJoin(pokemon, eq(pokemon.id, tradeListings.pokemonId))
        .innerJoin(species, eq(species.id, pokemon.speciesId))
        .where(where)
        .orderBy(desc(tradeListings.createdAt), asc(tradeListings.id))
        .limit(perPage)
        .offset(paginationOffset({ page: filters.page, perPage })),
      this.db
        .select({ total: count() })
        .from(tradeListings)
        .innerJoin(pokemon, eq(pokemon.id, tradeListings.pokemonId))
        .innerJoin(species, eq(species.id, pokemon.speciesId))
        .where(where),
    ]);

    return buildPaginationData({
      page: filters.page,
      perPage,
      total,
      rows: await this.findListings(ids.map(({ id }) => id)),
    });
  }

  private buildFilters(filters: ListListingsFilters) {
    return and(
      eq(tradeListings.status, ListingStatus.Open),
      gt(tradeListings.expiresAt, new Date()),
      filters.search ? ilike(species.name, `%${filters.search}%`) : undefined,
      filters.types?.length
        ? arrayContains(species.types, filters.types)
        : undefined,
      filters.isShiny ? eq(pokemon.isShiny, true) : undefined,
      filters.minBoost ? gte(pokemon.boost, filters.minBoost) : undefined,
      filters.minLevel ? gte(pokemon.level, filters.minLevel) : undefined,
    );
  }

  private async findListings(ids: string[]) {
    if (ids.length === 0) return [];

    const listings = await this.db.query.tradeListings.findMany({
      ...MARKET_LISTING,
      where: { id: { in: ids } },
      orderBy: { createdAt: 'desc', id: 'asc' },
    });

    return listings.map((listing) => ({
      ...listing,
      pokemon: withStats(listing.pokemon, this.game.pokemon),
    }));
  }
}
