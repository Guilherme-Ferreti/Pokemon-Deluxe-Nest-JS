import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { DashboardController } from './dashboard.controller.js';
import { DashboardGetWaitingService } from './services/dashboard-get-waiting.service.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig)],
  controllers: [DashboardController],
  providers: [DashboardGetWaitingService],
})
export class DashboardModule {}
