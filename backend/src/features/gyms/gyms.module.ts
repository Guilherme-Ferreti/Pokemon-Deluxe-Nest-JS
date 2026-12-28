import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { BattleModule } from '../battle/battle.module.js';
import { TrainersModule } from '../trainers/trainers.module.js';
import { GymsController } from './gyms.controller.js';
import { GymsChallengeService } from './services/gyms-challenge.service.js';
import { GymsGetRegionService } from './services/gyms-get-region.service.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig), BattleModule, TrainersModule],
  controllers: [GymsController],
  providers: [GymsGetRegionService, GymsChallengeService],
})
export class GymsModule {}
