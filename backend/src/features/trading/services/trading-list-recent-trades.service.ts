import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import { ListingStatus } from '../../../common/types/listing-status.enum.js';
import gameConfig from '../../../config/game.config.js';
import type { Database } from '../../../database/types.js';
import {
  ITEM_STACK,
  PLAYER_COLUMNS,
  POKEMON_SUMMARY,
} from '../queries/trade-queries.js';

@Injectable()
export class TradingListRecentTradesService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  listRecentTrades(limit = this.game.trading.recentTradesSize) {
    return this.db.query.tradeListings.findMany({
      columns: { id: true, tradedAt: true },
      with: {
        user: { columns: PLAYER_COLUMNS },
        pokemon: POKEMON_SUMMARY,
        acceptedOffer: {
          columns: { id: true },
          with: {
            user: { columns: PLAYER_COLUMNS },
            pokemon: POKEMON_SUMMARY,
            items: ITEM_STACK,
          },
        },
      },
      where: { status: ListingStatus.Traded, acceptedOffer: true },
      orderBy: { tradedAt: 'desc', id: 'asc' },
      limit,
    });
  }
}
