import { Module } from '@nestjs/common';
import { PokedexController } from './controllers/pokedex.controller.js';
import { AutocompleteSpeciesHandler } from './queries/autocomplete-species/autocomplete-species.handler.js';
import { GetSpeciesHandler } from './queries/get-species/get-species.handler.js';
import { ListSpeciesHandler } from './queries/list-species/list-species.handler.js';

@Module({
  controllers: [PokedexController],
  providers: [
    AutocompleteSpeciesHandler,
    GetSpeciesHandler,
    ListSpeciesHandler,
  ],
})
export class PokedexModule {}
