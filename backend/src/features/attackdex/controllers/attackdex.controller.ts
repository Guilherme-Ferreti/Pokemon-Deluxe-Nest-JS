import {
  Controller,
  Get,
  Query,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ListMovesQuery } from '../queries/list-moves/list-moves.query.js';
import {
  listMovesFiltersSchema,
  type ListMovesFilters,
} from '../schemas/filters/list-moves-filters.schema.js';
import { listMovesResponseSchema } from '../schemas/responses/list-moves-response.schema.js';

@Controller('attackdex')
@UseInterceptors(StandardSchemaSerializerInterceptor)
export class AttackdexController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get('moves')
  @SerializeOptions({ schema: listMovesResponseSchema })
  listMoves(
    @Query({ schema: listMovesFiltersSchema }) filters: ListMovesFilters,
  ) {
    return this.queryBus.execute(new ListMovesQuery(filters));
  }
}
