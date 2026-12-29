import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { PlayersController } from './controllers/players.controller.js';
import { GetPlayerHandler } from './queries/get-player/get-player.handler.js';
import { ListPlayersHandler } from './queries/list-players/list-players.handler.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig)],
  controllers: [PlayersController],
  providers: [GetPlayerHandler, ListPlayersHandler],
})
export class PlayersModule {}
