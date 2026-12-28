import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../auth/session-auth.provider.js';
import { getTowerResponseSchema } from './schemas/get-tower-response.schema.js';
import {
  listTowerPokemonQuerySchema,
  type ListTowerPokemonQuery,
} from './schemas/list-tower-pokemon-query.schema.js';
import { towerPokemonSchema } from './schemas/tower-pokemon.schema.js';
import {
  towerTeamInputSchema,
  type TowerTeamInput,
} from './schemas/tower-team-input.schema.js';
import { BattleTowerClimbService } from './services/battle-tower-climb.service.js';
import { BattleTowerGetService } from './services/battle-tower-get.service.js';
import { BattleTowerListPokemonService } from './services/battle-tower-list-pokemon.service.js';
import { BattleTowerQuitRunService } from './services/battle-tower-quit-run.service.js';
import { BattleTowerReorderTeamService } from './services/battle-tower-reorder-team.service.js';
import { BattleTowerStartRunService } from './services/battle-tower-start-run.service.js';

@Controller('battle-tower')
export class BattleTowerController {
  constructor(
    private readonly battleTowerGetService: BattleTowerGetService,
    private readonly battleTowerListPokemonService: BattleTowerListPokemonService,
    private readonly battleTowerStartRunService: BattleTowerStartRunService,
    private readonly battleTowerClimbService: BattleTowerClimbService,
    private readonly battleTowerReorderTeamService: BattleTowerReorderTeamService,
    private readonly battleTowerQuitRunService: BattleTowerQuitRunService,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: getTowerResponseSchema })
  getTower(@CurrentUser() user: AuthUser) {
    return this.battleTowerGetService.getTower(user.id);
  }

  @Get('pokemon')
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: towerPokemonSchema })
  listPokemon(
    @CurrentUser() user: AuthUser,
    @Query({ schema: listTowerPokemonQuerySchema })
    query: ListTowerPokemonQuery,
  ) {
    return this.battleTowerListPokemonService.listPokemon(user.id, query);
  }

  @Post('run')
  @HttpCode(HttpStatus.NO_CONTENT)
  async startRun(
    @CurrentUser() user: AuthUser,
    @Body({ schema: towerTeamInputSchema }) input: TowerTeamInput,
  ) {
    await this.battleTowerStartRunService.startRun(user.id, input.pokemonIds);
  }

  @Post('run/climb')
  @HttpCode(HttpStatus.NO_CONTENT)
  async climb(@CurrentUser() user: AuthUser) {
    await this.battleTowerClimbService.climb(user.id);
  }

  @Post('run/order')
  @HttpCode(HttpStatus.NO_CONTENT)
  async reorderTeam(
    @CurrentUser() user: AuthUser,
    @Body({ schema: towerTeamInputSchema }) input: TowerTeamInput,
  ) {
    await this.battleTowerReorderTeamService.reorderTeam(
      user.id,
      input.pokemonIds,
    );
  }

  @Delete('run')
  @HttpCode(HttpStatus.NO_CONTENT)
  async quitRun(@CurrentUser() user: AuthUser) {
    await this.battleTowerQuitRunService.quitRun(user.id);
  }
}
