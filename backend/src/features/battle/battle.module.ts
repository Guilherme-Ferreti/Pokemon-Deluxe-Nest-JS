import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { InventoryModule } from '../inventory/inventory.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { BattleController } from './battle.controller.js';
import { BattleForfeitService } from './services/battle-forfeit.service.js';
import { BattleSendOutPokemonService } from './services/battle-send-out-pokemon.service.js';
import { BattleStartWildService } from './services/battle-start-wild.service.js';
import { BattleSwitchPokemonService } from './services/battle-switch-pokemon.service.js';
import { BattleTakeTurnService } from './services/battle-take-turn.service.js';
import { BattleCatchContextService } from './services/battle-catch-context.service.js';
import { BattleGetService } from './services/battle-get.service.js';
import { BattleDeleteEndedService } from './services/battle-delete-ended.service.js';
import { BattleExperienceService } from './services/battle-experience.service.js';
import { BattleOngoingService } from './services/battle-ongoing.service.js';
import { BattleThrowBallService } from './services/battle-throw-ball.service.js';
import { BattleService } from './services/battle.service.js';

@Module({
  imports: [
    ConfigModule.forFeature(gameConfig),
    InventoryModule,
    PokemonModule,
  ],
  controllers: [BattleController],
  providers: [
    BattleService,
    BattleGetService,
    BattleCatchContextService,
    BattleStartWildService,
    BattleTakeTurnService,
    BattleSwitchPokemonService,
    BattleSendOutPokemonService,
    BattleForfeitService,
    BattleThrowBallService,
    BattleOngoingService,
    BattleExperienceService,
    BattleDeleteEndedService,
  ],
  exports: [BattleOngoingService, BattleStartWildService],
})
export class BattleModule {}
