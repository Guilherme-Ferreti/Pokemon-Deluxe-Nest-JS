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
import { CurrentUser } from '@nestjs/authentication';
import type { Area } from '../../common/types/area.enum.js';
import type { AuthUser } from '../auth/session-auth.provider.js';
import { areaPipe } from './pipes/area.pipe.js';
import { areaSpeciesSchema } from './schemas/area-species.schema.js';
import { getAreaResponseSchema } from './schemas/get-area-response.schema.js';
import { listAreasResponseSchema } from './schemas/list-areas-response.schema.js';
import { ExplorationBattleEncounterService } from './services/exploration-battle-encounter.service.js';
import { ExplorationExploreAreaService } from './services/exploration-explore-area.service.js';
import { ExplorationGetAreaService } from './services/exploration-get-area.service.js';
import { ExplorationListAreasService } from './services/exploration-list-areas.service.js';
import { ExplorationListSpeciesService } from './services/exploration-list-species.service.js';

@Controller('exploration')
export class ExplorationController {
  constructor(
    private readonly explorationListAreasService: ExplorationListAreasService,
    private readonly explorationGetAreaService: ExplorationGetAreaService,
    private readonly explorationListSpeciesService: ExplorationListSpeciesService,
    private readonly explorationExploreAreaService: ExplorationExploreAreaService,
    private readonly explorationBattleEncounterService: ExplorationBattleEncounterService,
  ) {}

  @Get('areas')
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: listAreasResponseSchema })
  listAreas(@CurrentUser() user: AuthUser) {
    return this.explorationListAreasService.listAreas(user.id);
  }

  @Get('areas/:area')
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: getAreaResponseSchema })
  getArea(@CurrentUser() user: AuthUser, @Param('area', areaPipe) area: Area) {
    return this.explorationGetAreaService.getArea(user.id, area);
  }

  @Get('areas/:area/species')
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: areaSpeciesSchema })
  listSpecies(@Param('area', areaPipe) area: Area) {
    return this.explorationListSpeciesService.listSpecies(area);
  }

  @Post('areas/:area/explore')
  @HttpCode(HttpStatus.NO_CONTENT)
  async exploreArea(
    @CurrentUser() user: AuthUser,
    @Param('area', areaPipe) area: Area,
  ) {
    await this.explorationExploreAreaService.exploreArea(user.id, area);
  }

  @Post('encounter/battle')
  @HttpCode(HttpStatus.NO_CONTENT)
  async battleEncounter(@CurrentUser() user: AuthUser) {
    await this.explorationBattleEncounterService.battleEncounter(user.id);
  }
}
