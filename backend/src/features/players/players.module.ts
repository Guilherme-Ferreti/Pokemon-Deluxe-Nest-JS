import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { PlayersController } from './players.controller.js';
import { PlayersGetService } from './services/players-get.service.js';
import { PlayersListService } from './services/players-list.service.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig)],
  controllers: [PlayersController],
  providers: [PlayersGetService, PlayersListService],
})
export class PlayersModule {}
