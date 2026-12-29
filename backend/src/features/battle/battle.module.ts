import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { EconomyModule } from '../economy/economy.module.js';
import { InventoryModule } from '../inventory/inventory.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { BattleController } from './controllers/battle.controller.js';
import { ForfeitBattleHandler } from './commands/forfeit-battle/forfeit-battle.handler.js';
import { SendOutPokemonHandler } from './commands/send-out-pokemon/send-out-pokemon.handler.js';
import { EliteFourRunService } from './services/elite-four-run.service.js';
import { TowerDetailsService } from './services/tower-details.service.js';
import { TowerRunService } from './services/tower-run.service.js';
import { TrainerDetailsService } from './services/trainer-details.service.js';
import { VictoryService } from './services/victory.service.js';
import { PayoutService } from './services/payout.service.js';
import { StartBattleService } from './services/start-battle.service.js';
import { StartTrainerBattleService } from './services/start-trainer-battle.service.js';
import { StartWildBattleService } from './services/start-wild-battle.service.js';
import { SwitchPokemonHandler } from './commands/switch-pokemon/switch-pokemon.handler.js';
import { TakeTurnHandler } from './commands/take-turn/take-turn.handler.js';
import { CatchContextService } from './services/catch-context.service.js';
import { GetBattleHandler } from './queries/get-battle/get-battle.handler.js';
import { DeleteEndedBattlesService } from './services/delete-ended-battles.service.js';
import { BattleEventsService } from './services/battle-events.service.js';
import { ExperienceService } from './services/experience.service.js';
import { OngoingBattleService } from './services/ongoing-battle.service.js';
import { ThrowBallHandler } from './commands/throw-ball/throw-ball.handler.js';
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
    GetBattleHandler,
    CatchContextService,
    StartBattleService,
    StartWildBattleService,
    StartTrainerBattleService,
    TakeTurnHandler,
    SwitchPokemonHandler,
    SendOutPokemonHandler,
    ForfeitBattleHandler,
    ThrowBallHandler,
    OngoingBattleService,
    ExperienceService,
    BattleEventsService,
    PayoutService,
    VictoryService,
    EliteFourRunService,
    TrainerDetailsService,
    TowerRunService,
    TowerDetailsService,
    DeleteEndedBattlesService,
  ],
  exports: [
    OngoingBattleService,
    StartWildBattleService,
    StartTrainerBattleService,
    TowerRunService,
  ],
})
export class BattleModule {}
