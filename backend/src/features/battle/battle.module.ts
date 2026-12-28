import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { EconomyModule } from '../economy/economy.module.js';
import { InventoryModule } from '../inventory/inventory.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { BattleController } from './battle.controller.js';
import { BattleForfeitService } from './services/battle-forfeit.service.js';
import { BattleSendOutPokemonService } from './services/battle-send-out-pokemon.service.js';
import { BattleEliteFourRunService } from './services/battle-elite-four-run.service.js';
import { BattleTowerDetailsService } from './services/battle-tower-details.service.js';
import { BattleTowerRunService } from './services/battle-tower-run.service.js';
import { BattleTrainerDetailsService } from './services/battle-trainer-details.service.js';
import { BattleVictoryService } from './services/battle-victory.service.js';
import { BattlePayoutService } from './services/battle-payout.service.js';
import { BattleStartService } from './services/battle-start.service.js';
import { BattleStartTrainerService } from './services/battle-start-trainer.service.js';
import { BattleStartWildService } from './services/battle-start-wild.service.js';
import { BattleSwitchPokemonService } from './services/battle-switch-pokemon.service.js';
import { BattleTakeTurnService } from './services/battle-take-turn.service.js';
import { BattleCatchContextService } from './services/battle-catch-context.service.js';
import { BattleGetService } from './services/battle-get.service.js';
import { BattleDeleteEndedService } from './services/battle-delete-ended.service.js';
import { BattleEventsService } from './services/battle-events.service.js';
import { BattleExperienceService } from './services/battle-experience.service.js';
import { BattleOngoingService } from './services/battle-ongoing.service.js';
import { BattleThrowBallService } from './services/battle-throw-ball.service.js';
import { BattleService } from './services/battle.service.js';

@Module({
  imports: [
    ConfigModule.forFeature(gameConfig),
    EconomyModule,
    InventoryModule,
    PokemonModule,
  ],
  controllers: [BattleController],
  providers: [
    BattleService,
    BattleGetService,
    BattleCatchContextService,
    BattleStartService,
    BattleStartWildService,
    BattleStartTrainerService,
    BattleTakeTurnService,
    BattleSwitchPokemonService,
    BattleSendOutPokemonService,
    BattleForfeitService,
    BattleThrowBallService,
    BattleOngoingService,
    BattleExperienceService,
    BattleEventsService,
    BattlePayoutService,
    BattleVictoryService,
    BattleEliteFourRunService,
    BattleTrainerDetailsService,
    BattleTowerRunService,
    BattleTowerDetailsService,
    BattleDeleteEndedService,
  ],
  exports: [
    BattleOngoingService,
    BattleStartWildService,
    BattleStartTrainerService,
    BattleTowerRunService,
  ],
})
export class BattleModule {}
