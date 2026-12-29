import {
  Controller,
  Get,
  Param,
  Query,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../../auth/session/session-auth.provider.js';
import { autocompleteSpeciesFiltersSchema } from '../schemas/filters/autocomplete-species-filters.schema.js';
import type { AutocompleteSpeciesFilters } from '../schemas/filters/autocomplete-species-filters.schema.js';
import { getSpeciesResponseSchema } from '../schemas/responses/get-species-response.schema.js';
import { listSpeciesFiltersSchema } from '../schemas/filters/list-species-filters.schema.js';
import type { ListSpeciesFilters } from '../schemas/filters/list-species-filters.schema.js';
import { listSpeciesResponseSchema } from '../schemas/responses/list-species-response.schema.js';
import { speciesSummarySchema } from '../schemas/responses/species-summary.schema.js';
import { AutocompleteSpeciesQuery } from '../queries/autocomplete-species/autocomplete-species.query.js';
import { GetSpeciesQuery } from '../queries/get-species/get-species.query.js';
import { ListSpeciesQuery } from '../queries/list-species/list-species.query.js';

@Controller('pokedex')
@UseInterceptors(StandardSchemaSerializerInterceptor)
export class PokedexController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get('autocomplete')
  @SerializeOptions({ schema: speciesSummarySchema })
  autocompleteSpecies(
    @Query({ schema: autocompleteSpeciesFiltersSchema })
    filters: AutocompleteSpeciesFilters,
  ) {
    return this.queryBus.execute(new AutocompleteSpeciesQuery(filters));
  }

  @Get('species')
  @SerializeOptions({ schema: listSpeciesResponseSchema })
  listSpecies(
    @CurrentUser() user: AuthUser,
    @Query({ schema: listSpeciesFiltersSchema }) filters: ListSpeciesFilters,
  ) {
    return this.queryBus.execute(new ListSpeciesQuery(user.id, filters));
  }

  @Get('species/:slug')
  @SerializeOptions({ schema: getSpeciesResponseSchema })
  getSpecies(@CurrentUser() user: AuthUser, @Param('slug') slug: string) {
    return this.queryBus.execute(new GetSpeciesQuery(user.id, slug));
  }
}
