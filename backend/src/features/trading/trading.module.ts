import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { BattleModule } from '../battle/battle.module.js';
import { EconomyModule } from '../economy/economy.module.js';
import { InventoryModule } from '../inventory/inventory.module.js';
import { PartyModule } from '../party/party.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { TradingAcceptOfferService } from './services/trading-accept-offer.service.js';
import { TradingCancelListingService } from './services/trading-cancel-listing.service.js';
import { TradingCreateListingService } from './services/trading-create-listing.service.js';
import { TradingDeclineOfferService } from './services/trading-decline-offer.service.js';
import { TradingExpireListingsService } from './services/trading-expire-listings.service.js';
import { TradingGetListingService } from './services/trading-get-listing.service.js';
import { TradingGetMyTradesService } from './services/trading-get-my-trades.service.js';
import { TradingListListingsService } from './services/trading-list-listings.service.js';
import { TradingListPlayerListingsService } from './services/trading-list-player-listings.service.js';
import { TradingListRecentTradesService } from './services/trading-list-recent-trades.service.js';
import { TradingListTradeableItemsService } from './services/trading-list-tradeable-items.service.js';
import { TradingListTradeablePokemonService } from './services/trading-list-tradeable-pokemon.service.js';
import { TradingMakeOfferService } from './services/trading-make-offer.service.js';
import { TradingWithdrawOfferService } from './services/trading-withdraw-offer.service.js';
import { TradingService } from './services/trading.service.js';
import { TradeListingsController } from './trade-listings.controller.js';
import { TradeOffersController } from './trade-offers.controller.js';
import { TradingController } from './trading.controller.js';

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
    TradingAcceptOfferService,
    TradingCancelListingService,
    TradingCreateListingService,
    TradingDeclineOfferService,
    TradingExpireListingsService,
    TradingGetListingService,
    TradingGetMyTradesService,
    TradingListListingsService,
    TradingListPlayerListingsService,
    TradingListRecentTradesService,
    TradingListTradeableItemsService,
    TradingListTradeablePokemonService,
    TradingMakeOfferService,
    TradingWithdrawOfferService,
    TradingService,
  ],
  exports: [TradingListPlayerListingsService, TradingListRecentTradesService],
})
export class TradingModule {}
