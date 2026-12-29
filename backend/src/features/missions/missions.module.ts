import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { EconomyModule } from '../economy/economy.module.js';
import { InventoryModule } from '../inventory/inventory.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { MissionsListener } from './listeners/missions.listener.js';
import { MissionsController } from './controllers/missions.controller.js';
import { MissionsAdvanceService } from './services/missions-advance.service.js';
import { MissionsAssignService } from './services/missions-assign.service.js';
import { ClaimMissionHandler } from './commands/claim-mission/claim-mission.handler.js';
import { CountClaimableHandler } from './queries/count-claimable/count-claimable.handler.js';
import { GetDailiesHandler } from './queries/get-dailies/get-dailies.handler.js';
import { GetMissionsHandler } from './queries/get-missions/get-missions.handler.js';
import { RerollMissionHandler } from './commands/reroll-mission/reroll-mission.handler.js';
import { MissionsRewardService } from './services/missions-reward.service.js';
import { MissionsStandingService } from './services/missions-standing.service.js';
import { MissionsService } from './services/missions.service.js';

@Module({
  imports: [
    ConfigModule.forFeature(gameConfig),
    EconomyModule,
    InventoryModule,
    PokemonModule,
  ],
  controllers: [MissionsController],
  providers: [
    MissionsService,
    GetMissionsHandler,
    GetDailiesHandler,
    CountClaimableHandler,
    ClaimMissionHandler,
    RerollMissionHandler,
    MissionsAssignService,
    MissionsAdvanceService,
    MissionsStandingService,
    MissionsRewardService,
    MissionsListener,
  ],
})
export class MissionsModule {}
