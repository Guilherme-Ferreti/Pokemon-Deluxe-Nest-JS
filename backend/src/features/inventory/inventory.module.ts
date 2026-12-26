import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { InventoryService } from './services/inventory.service.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig)],
  providers: [InventoryService],
  exports: [InventoryService],
})
export class InventoryModule {}
