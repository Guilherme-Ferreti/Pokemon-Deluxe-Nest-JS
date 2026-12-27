import { Module } from '@nestjs/common';
import { PokedexController } from './pokedex.controller.js';
import { PokedexAutocompleteService } from './services/pokedex-autocomplete.service.js';
import { PokedexGetService } from './services/pokedex-get.service.js';
import { PokedexListService } from './services/pokedex-list.service.js';

@Module({
  controllers: [PokedexController],
  providers: [
    PokedexAutocompleteService,
    PokedexGetService,
    PokedexListService,
  ],
})
export class PokedexModule {}
