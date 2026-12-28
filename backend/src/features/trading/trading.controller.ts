import {
  Controller,
  Get,
  Inject,
  Query,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { ConfigType } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import type { AuthUser } from '../auth/session-auth.provider.js';
import { getMyTradesResponseSchema } from './schemas/get-my-trades-response.schema.js';
import { getRulesResponseSchema } from './schemas/get-rules-response.schema.js';
import {
  listTradeablePokemonQuerySchema,
  type ListTradeablePokemonQuery,
} from './schemas/list-tradeable-pokemon-query.schema.js';
import { recentTradeSchema } from './schemas/recent-trade.schema.js';
import { tradeablePokemonSchema } from './schemas/tradeable-pokemon.schema.js';
import { tradedItemSchema } from './schemas/traded-item.schema.js';
import { TradingGetMyTradesService } from './services/trading-get-my-trades.service.js';
import { TradingListRecentTradesService } from './services/trading-list-recent-trades.service.js';
import { TradingListTradeableItemsService } from './services/trading-list-tradeable-items.service.js';
import { TradingListTradeablePokemonService } from './services/trading-list-tradeable-pokemon.service.js';

@Controller('trading')
@UseInterceptors(StandardSchemaSerializerInterceptor)
export class TradingController {
  constructor(
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly tradingGetMyTradesService: TradingGetMyTradesService,
    private readonly tradingListRecentTradesService: TradingListRecentTradesService,
    private readonly tradingListTradeablePokemonService: TradingListTradeablePokemonService,
    private readonly tradingListTradeableItemsService: TradingListTradeableItemsService,
  ) {}

  @Get('rules')
  @SerializeOptions({ schema: getRulesResponseSchema })
  getRules() {
    return this.game.trading;
  }

  @Get('mine')
  @SerializeOptions({ schema: getMyTradesResponseSchema })
  getMyTrades(@CurrentUser() user: AuthUser) {
    return this.tradingGetMyTradesService.getMyTrades(user.id);
  }

  @Get('recent-trades')
  @SerializeOptions({ schema: recentTradeSchema })
  listRecentTrades() {
    return this.tradingListRecentTradesService.listRecentTrades();
  }

  @Get('tradeable-pokemon')
  @SerializeOptions({ schema: tradeablePokemonSchema })
  listTradeablePokemon(
    @CurrentUser() user: AuthUser,
    @Query({ schema: listTradeablePokemonQuerySchema })
    { search }: ListTradeablePokemonQuery,
  ) {
    return this.tradingListTradeablePokemonService.listTradeablePokemon(
      user.id,
      search,
    );
  }

  @Get('tradeable-items')
  @SerializeOptions({ schema: tradedItemSchema })
  listTradeableItems(@CurrentUser() user: AuthUser) {
    return this.tradingListTradeableItemsService.listTradeableItems(user.id);
  }
}
