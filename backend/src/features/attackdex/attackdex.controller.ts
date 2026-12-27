import {
  Controller,
  Get,
  Query,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { listMovesQuerySchema } from './schemas/list-moves-query.schema.js';
import type { ListMovesQuery } from './schemas/list-moves-query.schema.js';
import { listMovesResponseSchema } from './schemas/list-moves-response.schema.js';
import { AttackdexListService } from './services/attackdex-list.service.js';

@Controller('attackdex')
@UseInterceptors(StandardSchemaSerializerInterceptor)
export class AttackdexController {
  constructor(private readonly attackdexListService: AttackdexListService) {}

  @Get('moves')
  @SerializeOptions({ schema: listMovesResponseSchema })
  listMoves(@Query({ schema: listMovesQuerySchema }) query: ListMovesQuery) {
    return this.attackdexListService.listMoves(query);
  }
}
