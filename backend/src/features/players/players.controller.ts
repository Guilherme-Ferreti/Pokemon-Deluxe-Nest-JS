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
import { uuidParamPipe } from '../../common/pipes/uuid-param.pipe.js';
import type { AuthUser } from '../auth/session-auth.provider.js';
import { getPlayerResponseSchema } from './schemas/get-player-response.schema.js';
import {
  listPlayersQuerySchema,
  type ListPlayersQuery,
} from './schemas/list-players-query.schema.js';
import { listPlayersResponseSchema } from './schemas/list-players-response.schema.js';
import { PlayersGetService } from './services/players-get.service.js';
import { PlayersListService } from './services/players-list.service.js';

@Controller('players')
@UseInterceptors(StandardSchemaSerializerInterceptor)
export class PlayersController {
  constructor(
    private readonly playersListService: PlayersListService,
    private readonly playersGetService: PlayersGetService,
  ) {}

  @Get()
  @SerializeOptions({ schema: listPlayersResponseSchema })
  listPlayers(
    @Query({ schema: listPlayersQuerySchema }) query: ListPlayersQuery,
  ) {
    return this.playersListService.listPlayers(query);
  }

  @Get(':playerId')
  @SerializeOptions({ schema: getPlayerResponseSchema })
  getPlayer(
    @CurrentUser() user: AuthUser,
    @Param('playerId', uuidParamPipe) playerId: string,
  ) {
    return this.playersGetService.getPlayer(user.id, playerId);
  }
}
