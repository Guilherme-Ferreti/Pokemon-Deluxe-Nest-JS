import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { BattleModule } from '../battle/battle.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { ExplorationController } from './controllers/exploration.controller.js';
import { BattleEncounterHandler } from './commands/battle-encounter/battle-encounter.handler.js';
import { ExploreAreaHandler } from './commands/explore-area/explore-area.handler.js';
import { GetAreaHandler } from './queries/get-area/get-area.handler.js';
import { ListAreasHandler } from './queries/list-areas/list-areas.handler.js';
import { ListSpeciesHandler } from './queries/list-species/list-species.handler.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig), BattleModule, PokemonModule],
  controllers: [ExplorationController],
  providers: [
    ListAreasHandler,
    GetAreaHandler,
    ListSpeciesHandler,
    ExploreAreaHandler,
    BattleEncounterHandler,
  ],
})
export class ExplorationModule {}
