import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { BattleModule } from '../battle/battle.module.js';
import { EconomyModule } from '../economy/economy.module.js';
import { InventoryModule } from '../inventory/inventory.module.js';
import { PartyModule } from '../party/party.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { AcceptOfferHandler } from './commands/accept-offer/accept-offer.handler.js';
import { CancelListingHandler } from './commands/cancel-listing/cancel-listing.handler.js';
import { CreateListingHandler } from './commands/create-listing/create-listing.handler.js';
import { DeclineOfferHandler } from './commands/decline-offer/decline-offer.handler.js';
import { TradingExpireListingsService } from './services/trading-expire-listings.service.js';
import { GetListingHandler } from './queries/get-listing/get-listing.handler.js';
import { GetMyTradesHandler } from './queries/get-my-trades/get-my-trades.handler.js';
import { ListListingsHandler } from './queries/list-listings/list-listings.handler.js';
import { ListPlayerListingsHandler } from './queries/list-player-listings/list-player-listings.handler.js';
import { ListRecentTradesHandler } from './queries/list-recent-trades/list-recent-trades.handler.js';
import { ListTradeableItemsHandler } from './queries/list-tradeable-items/list-tradeable-items.handler.js';
import { ListTradeablePokemonHandler } from './queries/list-tradeable-pokemon/list-tradeable-pokemon.handler.js';
import { MakeOfferHandler } from './commands/make-offer/make-offer.handler.js';
import { WithdrawOfferHandler } from './commands/withdraw-offer/withdraw-offer.handler.js';
import { TradingService } from './services/trading.service.js';
import { TradeListingsController } from './controllers/trade-listings.controller.js';
import { TradeOffersController } from './controllers/trade-offers.controller.js';
import { TradingController } from './controllers/trading.controller.js';

@Module({
  imports: [
    ConfigModule.forFeature(gameConfig),
    BattleModule,
    EconomyModule,
    InventoryModule,
    PartyModule,
    PokemonModule,
  ],
  controllers: [
    TradingController,
    TradeListingsController,
    TradeOffersController,
  ],
  providers: [
    AcceptOfferHandler,
    CancelListingHandler,
    CreateListingHandler,
    DeclineOfferHandler,
    TradingExpireListingsService,
    GetListingHandler,
    GetMyTradesHandler,
    ListListingsHandler,
    ListPlayerListingsHandler,
    ListRecentTradesHandler,
    ListTradeableItemsHandler,
    ListTradeablePokemonHandler,
    MakeOfferHandler,
    WithdrawOfferHandler,
    TradingService,
  ],
})
export class TradingModule {}
