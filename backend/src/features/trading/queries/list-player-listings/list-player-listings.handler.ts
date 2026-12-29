import { Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { ListingStatus } from '../../../../common/types/listing-status.enum.js';
import gameConfig from '../../../../config/game.config.js';
import type { Database } from '../../../../database/types.js';
import { MARKET_LISTING, withStats } from '../../utils/trade-queries.js';
import { ListPlayerListingsQuery } from './list-player-listings.query.js';

@QueryHandler(ListPlayerListingsQuery)
export class ListPlayerListingsHandler implements IQueryHandler<ListPlayerListingsQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  async execute({ playerId }: ListPlayerListingsQuery) {
    const listings = await this.db.query.tradeListings.findMany({
      ...MARKET_LISTING,
      where: {
        userId: playerId,
        status: ListingStatus.Open,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc', id: 'asc' },
    });

    return listings.map((listing) => ({
      ...listing,
      pokemon: withStats(listing.pokemon, this.game.pokemon),
    }));
  }
}
