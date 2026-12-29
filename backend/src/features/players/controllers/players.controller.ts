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
import { uuidParamPipe } from '../../../common/pipes/uuid-param.pipe.js';
import type { AuthUser } from '../../auth/session/session-auth.provider.js';
import { getPlayerResponseSchema } from '../schemas/responses/get-player-response.schema.js';
import {
  listPlayersFiltersSchema,
  type ListPlayersFilters,
} from '../schemas/filters/list-players-filters.schema.js';
import { listPlayersResponseSchema } from '../schemas/responses/list-players-response.schema.js';
import { GetPlayerQuery } from '../queries/get-player/get-player.query.js';
import { ListPlayersQuery } from '../queries/list-players/list-players.query.js';

@Controller('players')
@UseInterceptors(StandardSchemaSerializerInterceptor)
export class PlayersController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get()
  @SerializeOptions({ schema: listPlayersResponseSchema })
  listPlayers(
    @Query({ schema: listPlayersFiltersSchema }) filters: ListPlayersFilters,
  ) {
    return this.queryBus.execute(new ListPlayersQuery(filters));
  }

  @Get(':playerId')
  @SerializeOptions({ schema: getPlayerResponseSchema })
  getPlayer(
    @CurrentUser() user: AuthUser,
    @Param('playerId', uuidParamPipe) playerId: string,
  ) {
    return this.queryBus.execute(new GetPlayerQuery(user.id, playerId));
  }
}
