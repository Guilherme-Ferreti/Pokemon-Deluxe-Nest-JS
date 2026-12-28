import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { BattleModule } from '../battle/battle.module.js';
import { TrainersChallengeService } from './services/trainers-challenge.service.js';
import { TrainersListService } from './services/trainers-list.service.js';
import { TrainersOpponentService } from './services/trainers-opponent.service.js';
import { TrainersController } from './trainers.controller.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig), BattleModule],
  controllers: [TrainersController],
  providers: [
    TrainersListService,
    TrainersChallengeService,
    TrainersOpponentService,
  ],
  exports: [TrainersOpponentService],
})
export class TrainersModule {}
