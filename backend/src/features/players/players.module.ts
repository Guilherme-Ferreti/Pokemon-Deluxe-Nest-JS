import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { TradingModule } from '../trading/trading.module.js';
import { PlayersController } from './players.controller.js';
import { PlayersGetService } from './services/players-get.service.js';
import { PlayersListService } from './services/players-list.service.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig), TradingModule],
  controllers: [PlayersController],
  providers: [PlayersGetService, PlayersListService],
})
export class PlayersModule {}
