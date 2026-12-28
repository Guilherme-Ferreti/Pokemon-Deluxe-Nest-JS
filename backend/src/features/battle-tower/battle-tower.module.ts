import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { BattleModule } from '../battle/battle.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { BattleTowerController } from './battle-tower.controller.js';
import { BattleTowerClimbService } from './services/battle-tower-climb.service.js';
import { BattleTowerGetService } from './services/battle-tower-get.service.js';
import { BattleTowerListPokemonService } from './services/battle-tower-list-pokemon.service.js';
import { BattleTowerQuitRunService } from './services/battle-tower-quit-run.service.js';
import { BattleTowerReorderTeamService } from './services/battle-tower-reorder-team.service.js';
import { BattleTowerStartRunService } from './services/battle-tower-start-run.service.js';
import { BattleTowerService } from './services/battle-tower.service.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig), BattleModule, PokemonModule],
  controllers: [BattleTowerController],
  providers: [
    BattleTowerService,
    BattleTowerGetService,
    BattleTowerListPokemonService,
    BattleTowerStartRunService,
    BattleTowerClimbService,
    BattleTowerReorderTeamService,
    BattleTowerQuitRunService,
  ],
})
export class BattleTowerModule {}
