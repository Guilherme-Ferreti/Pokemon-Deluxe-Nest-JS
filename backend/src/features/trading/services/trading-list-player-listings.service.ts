import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import { ListingStatus } from '../../../common/types/listing-status.enum.js';
import gameConfig from '../../../config/game.config.js';
import type { Database } from '../../../database/types.js';
import { MARKET_LISTING, withStats } from '../queries/trade-queries.js';

@Injectable()
export class TradingListPlayerListingsService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  async listPlayerListings(playerId: string) {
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
