import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CurrentUser } from '@nestjs/authentication';
import type { Area } from '../../../common/types/area.enum.js';
import type { AuthUser } from '../../auth/session/session-auth.provider.js';
import { areaPipe } from '../pipes/area.pipe.js';
import { areaSpeciesSchema } from '../schemas/responses/area-species.schema.js';
import { getAreaResponseSchema } from '../schemas/responses/get-area-response.schema.js';
import { listAreasResponseSchema } from '../schemas/responses/list-areas-response.schema.js';
import { BattleEncounterCommand } from '../commands/battle-encounter/battle-encounter.command.js';
import { ExploreAreaCommand } from '../commands/explore-area/explore-area.command.js';
import { GetAreaQuery } from '../queries/get-area/get-area.query.js';
import { ListAreasQuery } from '../queries/list-areas/list-areas.query.js';
import { ListSpeciesQuery } from '../queries/list-species/list-species.query.js';

@Controller('exploration')
export class ExplorationController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('areas')
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: listAreasResponseSchema })
  listAreas(@CurrentUser() user: AuthUser) {
    return this.queryBus.execute(new ListAreasQuery(user.id));
  }

  @Get('areas/:area')
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: getAreaResponseSchema })
  getArea(@CurrentUser() user: AuthUser, @Param('area', areaPipe) area: Area) {
    return this.queryBus.execute(new GetAreaQuery(user.id, area));
  }

  @Get('areas/:area/species')
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: areaSpeciesSchema })
  listSpecies(@Param('area', areaPipe) area: Area) {
    return this.queryBus.execute(new ListSpeciesQuery(area));
  }

  @Post('areas/:area/explore')
  @HttpCode(HttpStatus.NO_CONTENT)
  async exploreArea(
    @CurrentUser() user: AuthUser,
    @Param('area', areaPipe) area: Area,
  ) {
    await this.commandBus.execute(new ExploreAreaCommand(user.id, area));
  }

  @Post('encounter/battle')
  @HttpCode(HttpStatus.NO_CONTENT)
  async battleEncounter(@CurrentUser() user: AuthUser) {
    await this.commandBus.execute(new BattleEncounterCommand(user.id));
  }
}
