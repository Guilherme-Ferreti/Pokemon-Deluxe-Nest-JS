import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { BattleModule } from '../battle/battle.module.js';
import { TrainersModule } from '../trainers/trainers.module.js';
import { GymsController } from './controllers/gyms.controller.js';
import { ChallengeGymHandler } from './commands/challenge-gym/challenge-gym.handler.js';
import { GetRegionHandler } from './queries/get-region/get-region.handler.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig), BattleModule, TrainersModule],
  controllers: [GymsController],
  providers: [GetRegionHandler, ChallengeGymHandler],
})
export class GymsModule {}
