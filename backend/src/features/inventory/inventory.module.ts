import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { InventoryController } from './controllers/inventory.controller.js';
import { GetInventoryHandler } from './queries/get-inventory/get-inventory.handler.js';
import { SetXpShareHandler } from './commands/set-xp-share/set-xp-share.handler.js';
import { InventoryService } from './services/inventory.service.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig)],
  controllers: [InventoryController],
  providers: [InventoryService, GetInventoryHandler, SetXpShareHandler],
  exports: [InventoryService],
})
export class InventoryModule {}
