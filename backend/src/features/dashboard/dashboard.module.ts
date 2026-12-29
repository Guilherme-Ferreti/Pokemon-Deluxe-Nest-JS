import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { DashboardController } from './controllers/dashboard.controller.js';
import { GetWaitingHandler } from './queries/get-waiting/get-waiting.handler.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig)],
  controllers: [DashboardController],
  providers: [GetWaitingHandler],
})
export class DashboardModule {}
