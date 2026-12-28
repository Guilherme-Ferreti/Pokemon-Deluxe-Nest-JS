import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { EconomyModule } from '../economy/economy.module.js';
import { InventoryModule } from '../inventory/inventory.module.js';
import { ShopBuyItemService } from './services/shop-buy-item.service.js';
import { ShopGetService } from './services/shop-get.service.js';
import { TmRotationService } from './services/tm-rotation.service.js';
import { ShopController } from './shop.controller.js';

@Module({
  imports: [
    ConfigModule.forFeature(gameConfig),
    EconomyModule,
    InventoryModule,
  ],
  controllers: [ShopController],
  providers: [ShopGetService, ShopBuyItemService, TmRotationService],
})
export class ShopModule {}
