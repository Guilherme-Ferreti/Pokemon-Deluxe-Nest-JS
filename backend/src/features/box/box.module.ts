import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { BattleModule } from '../battle/battle.module.js';
import { InventoryModule } from '../inventory/inventory.module.js';
import { PartyModule } from '../party/party.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { BoxController } from './box.controller.js';
import { BoxListService } from './services/queries/box-list.service.js';
import { BoxGetService } from './services/queries/box-get.service.js';
import { BoxSetActiveMoveService } from './services/commands/box-set-active-move.service.js';
import { BoxReorderActiveMovesService } from './services/commands/box-reorder-active-moves.service.js';
import { BoxTeachTmService } from './services/commands/box-teach-tm.service.js';
import { BoxUseBoostStonesService } from './services/commands/box-use-boost-stones.service.js';
import { BoxEvolveService } from './services/commands/box-evolve.service.js';
import { BoxSetLockService } from './services/commands/box-set-lock.service.js';
import { BoxReleaseService } from './services/commands/box-release.service.js';

@Module({
  imports: [
    ConfigModule.forFeature(gameConfig),
    BattleModule,
    InventoryModule,
    PartyModule,
    PokemonModule,
  ],
  controllers: [BoxController],
  providers: [
    BoxListService,
    BoxGetService,
    BoxSetActiveMoveService,
    BoxReorderActiveMovesService,
    BoxTeachTmService,
    BoxUseBoostStonesService,
    BoxEvolveService,
    BoxSetLockService,
    BoxReleaseService,
  ],
})
export class BoxModule {}
