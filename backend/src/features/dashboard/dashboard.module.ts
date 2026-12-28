import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { CapturesModule } from '../captures/captures.module.js';
import { MissionsModule } from '../missions/missions.module.js';
import { TradingModule } from '../trading/trading.module.js';
import { DashboardController } from './dashboard.controller.js';
import { DashboardGetWaitingService } from './services/dashboard-get-waiting.service.js';

@Module({
  imports: [
    ConfigModule.forFeature(gameConfig),
    CapturesModule,
    MissionsModule,
    TradingModule,
  ],
  controllers: [DashboardController],
  providers: [DashboardGetWaitingService],
})
export class DashboardModule {}
