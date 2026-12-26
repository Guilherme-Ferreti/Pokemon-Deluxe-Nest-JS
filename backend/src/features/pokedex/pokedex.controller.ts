import {
  Controller,
  Get,
  Param,
  Query,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { PokedexService } from './services/pokedex.service.js';
import { listSpeciesQuerySchema } from './schemas/list-species-query.schema.js';
import type { ListSpeciesQuery } from './schemas/list-species-query.schema.js';
import { listSpeciesResponseSchema } from './schemas/list-species-response.schema.js';
import { getSpeciesResponseSchema } from './schemas/get-species-response.schema.js';

@Controller('pokedex')
@UseInterceptors(StandardSchemaSerializerInterceptor)
export class PokedexController {
  constructor(private readonly pokedexService: PokedexService) {}

  @Get('species')
  @SerializeOptions({ schema: listSpeciesResponseSchema })
  listSpecies(
    @Query({ schema: listSpeciesQuerySchema }) query: ListSpeciesQuery,
  ) {
    return this.pokedexService.listSpecies(query);
  }

  @Get('species/:slug')
  @SerializeOptions({ schema: getSpeciesResponseSchema })
  getSpecies(@Param('slug') slug: string) {
    return this.pokedexService.getSpecies(slug);
  }
}
