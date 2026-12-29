import {
  Controller,
  Get,
  Inject,
  Query,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { CurrentUser } from '@nestjs/authentication';
import type { ConfigType } from '@nestjs/config';
import gameConfig from '../../../config/game.config.js';
import type { AuthUser } from '../../auth/session/session-auth.provider.js';
import { getMyTradesResponseSchema } from '../schemas/responses/get-my-trades-response.schema.js';
import { getRulesResponseSchema } from '../schemas/responses/get-rules-response.schema.js';
import {
  listTradeablePokemonFiltersSchema,
  type ListTradeablePokemonFilters,
} from '../schemas/filters/list-tradeable-pokemon-filters.schema.js';
import { recentTradeSchema } from '../schemas/responses/recent-trade.schema.js';
import { tradeablePokemonSchema } from '../schemas/responses/tradeable-pokemon.schema.js';
import { tradedItemSchema } from '../schemas/responses/traded-item.schema.js';
import { GetMyTradesQuery } from '../queries/get-my-trades/get-my-trades.query.js';
import { ListRecentTradesQuery } from '../queries/list-recent-trades/list-recent-trades.query.js';
import { ListTradeableItemsQuery } from '../queries/list-tradeable-items/list-tradeable-items.query.js';
import { ListTradeablePokemonQuery } from '../queries/list-tradeable-pokemon/list-tradeable-pokemon.query.js';

@Controller('trading')
@UseInterceptors(StandardSchemaSerializerInterceptor)
export class TradingController {
  constructor(
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('rules')
  @SerializeOptions({ schema: getRulesResponseSchema })
  getRules() {
    return this.game.trading;
  }

  @Get('mine')
  @SerializeOptions({ schema: getMyTradesResponseSchema })
  getMyTrades(@CurrentUser() user: AuthUser) {
    return this.queryBus.execute(new GetMyTradesQuery(user.id));
  }

  @Get('recent-trades')
  @SerializeOptions({ schema: recentTradeSchema })
  listRecentTrades() {
    return this.queryBus.execute(new ListRecentTradesQuery());
  }

  @Get('tradeable-pokemon')
  @SerializeOptions({ schema: tradeablePokemonSchema })
  listTradeablePokemon(
    @CurrentUser() user: AuthUser,
    @Query({ schema: listTradeablePokemonFiltersSchema })
    filters: ListTradeablePokemonFilters,
  ) {
    return this.queryBus.execute(
      new ListTradeablePokemonQuery(user.id, filters),
    );
  }

  @Get('tradeable-items')
  @SerializeOptions({ schema: tradedItemSchema })
  listTradeableItems(@CurrentUser() user: AuthUser) {
    return this.queryBus.execute(new ListTradeableItemsQuery(user.id));
  }
}
