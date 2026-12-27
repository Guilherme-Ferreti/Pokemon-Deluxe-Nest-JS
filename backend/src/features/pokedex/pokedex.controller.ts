import {
  Controller,
  Get,
  Param,
  Query,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../auth/session-auth.provider.js';
import { autocompleteSpeciesQuerySchema } from './schemas/autocomplete-species-query.schema.js';
import type { AutocompleteSpeciesQuery } from './schemas/autocomplete-species-query.schema.js';
import { getSpeciesResponseSchema } from './schemas/get-species-response.schema.js';
import { listSpeciesQuerySchema } from './schemas/list-species-query.schema.js';
import type { ListSpeciesQuery } from './schemas/list-species-query.schema.js';
import { listSpeciesResponseSchema } from './schemas/list-species-response.schema.js';
import { speciesSummarySchema } from './schemas/species-summary.schema.js';
import { PokedexAutocompleteService } from './services/pokedex-autocomplete.service.js';
import { PokedexGetService } from './services/pokedex-get.service.js';
import { PokedexListService } from './services/pokedex-list.service.js';

@Controller('pokedex')
@UseInterceptors(StandardSchemaSerializerInterceptor)
export class PokedexController {
  constructor(
    private readonly pokedexAutocompleteService: PokedexAutocompleteService,
    private readonly pokedexGetService: PokedexGetService,
    private readonly pokedexListService: PokedexListService,
  ) {}

  @Get('autocomplete')
  @SerializeOptions({ schema: speciesSummarySchema })
  autocompleteSpecies(
    @Query({ schema: autocompleteSpeciesQuerySchema })
    query: AutocompleteSpeciesQuery,
  ) {
    return this.pokedexAutocompleteService.autocompleteSpecies(query);
  }

  @Get('species')
  @SerializeOptions({ schema: listSpeciesResponseSchema })
  listSpecies(
    @CurrentUser() user: AuthUser,
    @Query({ schema: listSpeciesQuerySchema }) query: ListSpeciesQuery,
  ) {
    return this.pokedexListService.listSpecies(user.id, query);
  }

  @Get('species/:slug')
  @SerializeOptions({ schema: getSpeciesResponseSchema })
  getSpecies(@CurrentUser() user: AuthUser, @Param('slug') slug: string) {
    return this.pokedexGetService.getSpecies(user.id, slug);
  }
}
