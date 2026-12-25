import {
  Controller,
  Get,
  Query,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { PokedexService } from './pokedex.service.js';
import { listSpeciesQuerySchema } from './schemas/list-species-query.schema.js';
import type { ListSpeciesQuery } from './schemas/list-species-query.schema.js';
import { listSpeciesResponse } from './schemas/list-species-response.schema.js';

@Controller('pokedex')
@UseInterceptors(StandardSchemaSerializerInterceptor)
export class PokedexController {
  constructor(private readonly pokedexService: PokedexService) {}

  @Get('species')
  @SerializeOptions({ schema: listSpeciesResponse })
  listSpecies(
    @Query({ schema: listSpeciesQuerySchema }) query: ListSpeciesQuery,
  ) {
    return this.pokedexService.listSpecies(query);
  }
}
