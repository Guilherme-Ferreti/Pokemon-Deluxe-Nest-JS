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
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../../auth/session/session-auth.provider.js';
import { getTowerResponseSchema } from '../schemas/responses/get-tower-response.schema.js';
import {
  listPokemonFiltersSchema,
  type ListPokemonFilters,
} from '../schemas/filters/list-pokemon-filters.schema.js';
import { towerPokemonSchema } from '../schemas/responses/tower-pokemon.schema.js';
import {
  towerTeamInputSchema,
  type TowerTeamInput,
} from '../schemas/inputs/tower-team-input.schema.js';
import { ClimbCommand } from '../commands/climb/climb.command.js';
import { GetTowerQuery } from '../queries/get-tower/get-tower.query.js';
import { ListPokemonQuery } from '../queries/list-pokemon/list-pokemon.query.js';
import { QuitRunCommand } from '../commands/quit-run/quit-run.command.js';
import { ReorderTeamCommand } from '../commands/reorder-team/reorder-team.command.js';
import { StartRunCommand } from '../commands/start-run/start-run.command.js';

@Controller('battle-tower')
export class BattleTowerController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: getTowerResponseSchema })
  getTower(@CurrentUser() user: AuthUser) {
    return this.queryBus.execute(new GetTowerQuery(user.id));
  }

  @Get('pokemon')
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: towerPokemonSchema })
  listPokemon(
    @CurrentUser() user: AuthUser,
    @Query({ schema: listPokemonFiltersSchema })
    filters: ListPokemonFilters,
  ) {
    return this.queryBus.execute(new ListPokemonQuery(user.id, filters));
  }

  @Post('run')
  @HttpCode(HttpStatus.NO_CONTENT)
  async startRun(
    @CurrentUser() user: AuthUser,
    @Body({ schema: towerTeamInputSchema }) input: TowerTeamInput,
  ) {
    await this.commandBus.execute(
      new StartRunCommand(user.id, input.pokemonIds),
    );
  }

  @Post('run/climb')
  @HttpCode(HttpStatus.NO_CONTENT)
  async climb(@CurrentUser() user: AuthUser) {
    await this.commandBus.execute(new ClimbCommand(user.id));
  }

  @Post('run/order')
  @HttpCode(HttpStatus.NO_CONTENT)
  async reorderTeam(
    @CurrentUser() user: AuthUser,
    @Body({ schema: towerTeamInputSchema }) input: TowerTeamInput,
  ) {
    await this.commandBus.execute(
      new ReorderTeamCommand(user.id, input.pokemonIds),
    );
  }

  @Delete('run')
  @HttpCode(HttpStatus.NO_CONTENT)
  async quitRun(@CurrentUser() user: AuthUser) {
    await this.commandBus.execute(new QuitRunCommand(user.id));
  }
}
