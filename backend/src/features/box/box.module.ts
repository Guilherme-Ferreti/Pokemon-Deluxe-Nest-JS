import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { BattleModule } from '../battle/battle.module.js';
import { InventoryModule } from '../inventory/inventory.module.js';
import { PartyModule } from '../party/party.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { BoxController } from './controllers/box.controller.js';
import { ListPokemonHandler } from './queries/list-pokemon/list-pokemon.handler.js';
import { GetPokemonHandler } from './queries/get-pokemon/get-pokemon.handler.js';
import { SetActiveMoveHandler } from './commands/set-active-move/set-active-move.handler.js';
import { ReorderActiveMovesHandler } from './commands/reorder-active-moves/reorder-active-moves.handler.js';
import { TeachTmHandler } from './commands/teach-tm/teach-tm.handler.js';
import { UseBoostStonesHandler } from './commands/use-boost-stones/use-boost-stones.handler.js';
import { EvolvePokemonHandler } from './commands/evolve-pokemon/evolve-pokemon.handler.js';
import { SetLockHandler } from './commands/set-lock/set-lock.handler.js';
import { ReleasePokemonHandler } from './commands/release-pokemon/release-pokemon.handler.js';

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
    ListPokemonHandler,
    GetPokemonHandler,
    SetActiveMoveHandler,
    ReorderActiveMovesHandler,
    TeachTmHandler,
    UseBoostStonesHandler,
    EvolvePokemonHandler,
    SetLockHandler,
    ReleasePokemonHandler,
  ],
})
export class BoxModule {}
