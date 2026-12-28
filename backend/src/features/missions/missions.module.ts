import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { EconomyModule } from '../economy/economy.module.js';
import { InventoryModule } from '../inventory/inventory.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { MissionsListener } from './listeners/missions.listener.js';
import { MissionsController } from './missions.controller.js';
import { MissionsAdvanceService } from './services/missions-advance.service.js';
import { MissionsAssignService } from './services/missions-assign.service.js';
import { MissionsClaimService } from './services/missions-claim.service.js';
import { MissionsCountClaimableService } from './services/missions-count-claimable.service.js';
import { MissionsGetDailiesService } from './services/missions-get-dailies.service.js';
import { MissionsGetService } from './services/missions-get.service.js';
import { MissionsRerollService } from './services/missions-reroll.service.js';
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
    MissionsGetService,
    MissionsGetDailiesService,
    MissionsCountClaimableService,
    MissionsClaimService,
    MissionsRerollService,
    MissionsAssignService,
    MissionsAdvanceService,
    MissionsStandingService,
    MissionsRewardService,
    MissionsListener,
  ],
  exports: [MissionsCountClaimableService, MissionsGetDailiesService],
})
export class MissionsModule {}
