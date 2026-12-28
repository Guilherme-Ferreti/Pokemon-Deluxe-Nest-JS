import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { InventoryController } from './inventory.controller.js';
import { InventoryGetService } from './services/inventory-get.service.js';
import { InventorySetXpShareService } from './services/inventory-set-xp-share.service.js';
import { InventoryService } from './services/inventory.service.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig)],
  controllers: [InventoryController],
  providers: [
    InventoryService,
    InventoryGetService,
    InventorySetXpShareService,
  ],
  exports: [InventoryService],
})
export class InventoryModule {}
