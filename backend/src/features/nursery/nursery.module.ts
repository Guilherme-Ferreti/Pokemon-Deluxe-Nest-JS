import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { EconomyModule } from '../economy/economy.module.js';
import { InventoryModule } from '../inventory/inventory.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { NurseryController } from './controllers/nursery.controller.js';
import { CatchPokemonHandler } from './commands/catch-pokemon/catch-pokemon.handler.js';
import { GetNurseryHandler } from './queries/get-nursery/get-nursery.handler.js';
import { HatchEggHandler } from './commands/hatch-egg/hatch-egg.handler.js';
import { PlaceEggHandler } from './commands/place-egg/place-egg.handler.js';
import { PurchaseIncubatorHandler } from './commands/purchase-incubator/purchase-incubator.handler.js';

@Module({
  imports: [
    ConfigModule.forFeature(gameConfig),
    EconomyModule,
    InventoryModule,
    PokemonModule,
  ],
  controllers: [NurseryController],
  providers: [
    GetNurseryHandler,
    PurchaseIncubatorHandler,
    PlaceEggHandler,
    HatchEggHandler,
    CatchPokemonHandler,
  ],
})
export class NurseryModule {}
