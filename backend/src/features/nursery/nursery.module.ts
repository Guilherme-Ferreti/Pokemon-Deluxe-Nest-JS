import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { EconomyModule } from '../economy/economy.module.js';
import { InventoryModule } from '../inventory/inventory.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { NurseryController } from './nursery.controller.js';
import { NurseryCatchPokemonService } from './services/nursery-catch-pokemon.service.js';
import { NurseryGetService } from './services/nursery-get.service.js';
import { NurseryHatchEggService } from './services/nursery-hatch-egg.service.js';
import { NurseryPlaceEggService } from './services/nursery-place-egg.service.js';
import { NurseryPurchaseIncubatorService } from './services/nursery-purchase-incubator.service.js';

@Module({
  imports: [
    ConfigModule.forFeature(gameConfig),
    EconomyModule,
    InventoryModule,
    PokemonModule,
  ],
  controllers: [NurseryController],
  providers: [
    NurseryGetService,
    NurseryPurchaseIncubatorService,
    NurseryPlaceEggService,
    NurseryHatchEggService,
    NurseryCatchPokemonService,
  ],
})
export class NurseryModule {}
