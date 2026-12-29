import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { EconomyModule } from '../economy/economy.module.js';
import { InventoryModule } from '../inventory/inventory.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { MissionsListener } from './listeners/missions.listener.js';
import { MissionsController } from './controllers/missions.controller.js';
import { AdvanceMissionsService } from './services/advance-missions.service.js';
import { AssignMissionsService } from './services/assign-missions.service.js';
import { ClaimMissionHandler } from './commands/claim-mission/claim-mission.handler.js';
import { CountClaimableHandler } from './queries/count-claimable/count-claimable.handler.js';
import { GetDailiesHandler } from './queries/get-dailies/get-dailies.handler.js';
import { GetMissionsHandler } from './queries/get-missions/get-missions.handler.js';
import { RerollMissionHandler } from './commands/reroll-mission/reroll-mission.handler.js';
import { MissionRewardService } from './services/mission-reward.service.js';
import { MissionStandingService } from './services/mission-standing.service.js';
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
    AssignMissionsService,
    AdvanceMissionsService,
    MissionStandingService,
    MissionRewardService,
    MissionsListener,
  ],
})
export class MissionsModule {}
