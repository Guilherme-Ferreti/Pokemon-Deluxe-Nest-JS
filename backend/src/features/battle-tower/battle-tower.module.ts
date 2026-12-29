import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { BattleModule } from '../battle/battle.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { BattleTowerController } from './controllers/battle-tower.controller.js';
import { ClimbHandler } from './commands/climb/climb.handler.js';
import { GetTowerHandler } from './queries/get-tower/get-tower.handler.js';
import { ListPokemonHandler } from './queries/list-pokemon/list-pokemon.handler.js';
import { QuitRunHandler } from './commands/quit-run/quit-run.handler.js';
import { ReorderTeamHandler } from './commands/reorder-team/reorder-team.handler.js';
import { StartRunHandler } from './commands/start-run/start-run.handler.js';
import { BattleTowerService } from './services/battle-tower.service.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig), BattleModule, PokemonModule],
  controllers: [BattleTowerController],
  providers: [
    BattleTowerService,
    GetTowerHandler,
    ListPokemonHandler,
    StartRunHandler,
    ClimbHandler,
    ReorderTeamHandler,
    QuitRunHandler,
  ],
})
export class BattleTowerModule {}
