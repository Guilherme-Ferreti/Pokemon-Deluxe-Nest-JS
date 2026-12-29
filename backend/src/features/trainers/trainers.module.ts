import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { BattleModule } from '../battle/battle.module.js';
import { ChallengeTrainerHandler } from './commands/challenge-trainer/challenge-trainer.handler.js';
import { ListTrainersHandler } from './queries/list-trainers/list-trainers.handler.js';
import { TrainerOpponentService } from './services/trainer-opponent.service.js';
import { TrainersController } from './controllers/trainers.controller.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig), BattleModule],
  controllers: [TrainersController],
  providers: [
    ListTrainersHandler,
    ChallengeTrainerHandler,
    TrainerOpponentService,
  ],
  exports: [TrainerOpponentService],
})
export class TrainersModule {}
