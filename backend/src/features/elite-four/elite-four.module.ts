import { Module } from '@nestjs/common';
import { BattleModule } from '../battle/battle.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { TrainersModule } from '../trainers/trainers.module.js';
import { EliteFourController } from './elite-four.controller.js';
import { EliteFourContinueRunService } from './services/elite-four-continue-run.service.js';
import { EliteFourQuitRunService } from './services/elite-four-quit-run.service.js';
import { EliteFourStartRunService } from './services/elite-four-start-run.service.js';
import { EliteFourService } from './services/elite-four.service.js';

@Module({
  imports: [BattleModule, PokemonModule, TrainersModule],
  controllers: [EliteFourController],
  providers: [
    EliteFourService,
    EliteFourStartRunService,
    EliteFourContinueRunService,
    EliteFourQuitRunService,
  ],
})
export class EliteFourModule {}
