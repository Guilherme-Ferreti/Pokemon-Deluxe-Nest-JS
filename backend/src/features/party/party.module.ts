import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { BattleModule } from '../battle/battle.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { PartyController } from './party.controller.js';
import { PartyAddPokemonService } from './services/party-add-pokemon.service.js';
import { PartyGetService } from './services/party-get.service.js';
import { PartyRemovePokemonService } from './services/party-remove-pokemon.service.js';
import { PartyReorderService } from './services/party-reorder.service.js';
import { PartySwapPokemonService } from './services/party-swap-pokemon.service.js';
import { PartyService } from './services/party.service.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig), BattleModule, PokemonModule],
  controllers: [PartyController],
  providers: [
    PartyService,
    PartyGetService,
    PartyReorderService,
    PartyAddPokemonService,
    PartyRemovePokemonService,
    PartySwapPokemonService,
  ],
  exports: [PartyService],
})
export class PartyModule {}
