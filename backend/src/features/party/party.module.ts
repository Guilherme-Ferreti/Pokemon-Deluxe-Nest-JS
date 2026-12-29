import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { BattleModule } from '../battle/battle.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { PartyController } from './controllers/party.controller.js';
import { AddPokemonHandler } from './commands/add-pokemon/add-pokemon.handler.js';
import { GetPartyHandler } from './queries/get-party/get-party.handler.js';
import { RemovePokemonHandler } from './commands/remove-pokemon/remove-pokemon.handler.js';
import { ReorderPartyHandler } from './commands/reorder-party/reorder-party.handler.js';
import { SwapPokemonHandler } from './commands/swap-pokemon/swap-pokemon.handler.js';
import { PartyService } from './services/party.service.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig), BattleModule, PokemonModule],
  controllers: [PartyController],
  providers: [
    PartyService,
    GetPartyHandler,
    ReorderPartyHandler,
    AddPokemonHandler,
    RemovePokemonHandler,
    SwapPokemonHandler,
  ],
  exports: [PartyService],
})
export class PartyModule {}
