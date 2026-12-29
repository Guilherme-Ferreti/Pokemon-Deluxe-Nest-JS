import { Module } from '@nestjs/common';
import { BattleModule } from '../battle/battle.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { TrainersModule } from '../trainers/trainers.module.js';
import { EliteFourController } from './controllers/elite-four.controller.js';
import { ContinueRunHandler } from './commands/continue-run/continue-run.handler.js';
import { QuitRunHandler } from './commands/quit-run/quit-run.handler.js';
import { StartRunHandler } from './commands/start-run/start-run.handler.js';
import { EliteFourService } from './services/elite-four.service.js';

@Module({
  imports: [BattleModule, PokemonModule, TrainersModule],
  controllers: [EliteFourController],
  providers: [
    EliteFourService,
    StartRunHandler,
    ContinueRunHandler,
    QuitRunHandler,
  ],
})
export class EliteFourModule {}
