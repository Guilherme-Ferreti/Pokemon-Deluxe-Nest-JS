import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { EconomyModule } from '../economy/economy.module.js';
import { InventoryModule } from '../inventory/inventory.module.js';
import { BuyItemHandler } from './commands/buy-item/buy-item.handler.js';
import { GetShopHandler } from './queries/get-shop/get-shop.handler.js';
import { TmRotationService } from './services/tm-rotation.service.js';
import { ShopController } from './controllers/shop.controller.js';

@Module({
  imports: [
    ConfigModule.forFeature(gameConfig),
    EconomyModule,
    InventoryModule,
  ],
  controllers: [ShopController],
  providers: [GetShopHandler, BuyItemHandler, TmRotationService],
})
export class ShopModule {}
