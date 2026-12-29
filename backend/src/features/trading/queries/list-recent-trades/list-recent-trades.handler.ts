import { Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { ListingStatus } from '../../../../common/types/listing-status.enum.js';
import gameConfig from '../../../../config/game.config.js';
import type { Database } from '../../../../database/types.js';
import {
  ITEM_STACK,
  PLAYER_COLUMNS,
  POKEMON_SUMMARY,
} from '../../utils/trade-queries.js';
import { ListRecentTradesQuery } from './list-recent-trades.query.js';

@QueryHandler(ListRecentTradesQuery)
export class ListRecentTradesHandler implements IQueryHandler<ListRecentTradesQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  async execute({
    limit = this.game.trading.recentTradesSize,
  }: ListRecentTradesQuery) {
    const trades = await this.db.query.tradeListings.findMany({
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

    // Every traded listing has both, which the column types can't tell.
    return trades.map((trade) => ({
      ...trade,
      tradedAt: trade.tradedAt!,
      acceptedOffer: trade.acceptedOffer!,
    }));
  }
}
