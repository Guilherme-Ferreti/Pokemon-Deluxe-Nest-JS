import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { BattleModule } from '../battle/battle.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { ExplorationController } from './exploration.controller.js';
import { ExplorationBattleEncounterService } from './services/exploration-battle-encounter.service.js';
import { ExplorationExploreAreaService } from './services/exploration-explore-area.service.js';
import { ExplorationGetAreaService } from './services/exploration-get-area.service.js';
import { ExplorationListAreasService } from './services/exploration-list-areas.service.js';
import { ExplorationListSpeciesService } from './services/exploration-list-species.service.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig), BattleModule, PokemonModule],
  controllers: [ExplorationController],
  providers: [
    ExplorationListAreasService,
    ExplorationGetAreaService,
    ExplorationListSpeciesService,
    ExplorationExploreAreaService,
    ExplorationBattleEncounterService,
  ],
})
export class ExplorationModule {}
