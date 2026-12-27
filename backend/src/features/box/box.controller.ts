import {
  Controller,
  Get,
  Query,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../auth/session-auth.provider.js';
import { listBoxQuerySchema } from './schemas/list-box-query.schema.js';
import type { ListBoxQuery } from './schemas/list-box-query.schema.js';
import { listBoxResponseSchema } from './schemas/list-box-response.schema.js';
import { BoxListService } from './services/box-list.service.js';

@Controller('box')
@UseInterceptors(StandardSchemaSerializerInterceptor)
export class BoxController {
  constructor(private readonly boxListService: BoxListService) {}

  @Get()
  @SerializeOptions({ schema: listBoxResponseSchema })
  listPokemon(
    @CurrentUser() user: AuthUser,
    @Query({ schema: listBoxQuerySchema }) query: ListBoxQuery,
  ) {
    return this.boxListService.listPokemon(user.id, query);
  }
}
