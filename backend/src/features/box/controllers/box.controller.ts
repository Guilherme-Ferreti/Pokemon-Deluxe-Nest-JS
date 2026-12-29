import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../../auth/session/session-auth.provider.js';
import { uuidParamPipe } from '../../../common/pipes/uuid-param.pipe.js';
import { getPokemonResponseSchema } from '../schemas/responses/get-pokemon-response.schema.js';
import {
  listPokemonFiltersSchema,
  type ListPokemonFilters,
} from '../schemas/filters/list-pokemon-filters.schema.js';
import { listPokemonResponseSchema } from '../schemas/responses/list-pokemon-response.schema.js';
import { ActiveMoveSlotPipe } from '../pipes/active-move-slot.pipe.js';
import {
  evolvePokemonInputSchema,
  type EvolvePokemonInput,
} from '../schemas/inputs/evolve-pokemon-input.schema.js';
import {
  reorderActiveMovesInputSchema,
  type ReorderActiveMovesInput,
} from '../schemas/inputs/reorder-active-moves-input.schema.js';
import {
  setActiveMoveInputSchema,
  type SetActiveMoveInput,
} from '../schemas/inputs/set-active-move-input.schema.js';
import {
  setLockInputSchema,
  type SetLockInput,
} from '../schemas/inputs/set-lock-input.schema.js';
import {
  teachTmInputSchema,
  type TeachTmInput,
} from '../schemas/inputs/teach-tm-input.schema.js';
import {
  useBoostStonesInputSchema,
  type UseBoostStonesInput,
} from '../schemas/inputs/use-boost-stones-input.schema.js';
import { useBoostStonesResponseSchema } from '../schemas/responses/use-boost-stones-response.schema.js';
import { EvolvePokemonCommand } from '../commands/evolve-pokemon/evolve-pokemon.command.js';
import { GetPokemonQuery } from '../queries/get-pokemon/get-pokemon.query.js';
import { ListPokemonQuery } from '../queries/list-pokemon/list-pokemon.query.js';
import { ReleasePokemonCommand } from '../commands/release-pokemon/release-pokemon.command.js';
import { ReorderActiveMovesCommand } from '../commands/reorder-active-moves/reorder-active-moves.command.js';
import { SetActiveMoveCommand } from '../commands/set-active-move/set-active-move.command.js';
import { SetLockCommand } from '../commands/set-lock/set-lock.command.js';
import { TeachTmCommand } from '../commands/teach-tm/teach-tm.command.js';
import { UseBoostStonesCommand } from '../commands/use-boost-stones/use-boost-stones.command.js';

@Controller('box')
export class BoxController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: listPokemonResponseSchema })
  listPokemon(
    @CurrentUser() user: AuthUser,
    @Query({ schema: listPokemonFiltersSchema }) filters: ListPokemonFilters,
  ) {
    return this.queryBus.execute(new ListPokemonQuery(user.id, filters));
  }

  @Get(':pokemonId')
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: getPokemonResponseSchema })
  getPokemon(
    @CurrentUser() user: AuthUser,
    @Param('pokemonId', uuidParamPipe) pokemonId: string,
  ) {
    return this.queryBus.execute(new GetPokemonQuery(user.id, pokemonId));
  }

  @Put(':pokemonId/active-moves/:slot')
  @HttpCode(HttpStatus.NO_CONTENT)
  async setActiveMove(
    @CurrentUser() user: AuthUser,
    @Param('pokemonId', uuidParamPipe) pokemonId: string,
    @Param('slot', ActiveMoveSlotPipe) slot: number,
    @Body({ schema: setActiveMoveInputSchema }) input: SetActiveMoveInput,
  ) {
    await this.commandBus.execute(
      new SetActiveMoveCommand(user.id, pokemonId, slot, input.moveId),
    );
  }

  @Post(':pokemonId/active-moves/order')
  @HttpCode(HttpStatus.NO_CONTENT)
  async reorderActiveMoves(
    @CurrentUser() user: AuthUser,
    @Param('pokemonId', uuidParamPipe) pokemonId: string,
    @Body({ schema: reorderActiveMovesInputSchema })
    input: ReorderActiveMovesInput,
  ) {
    await this.commandBus.execute(
      new ReorderActiveMovesCommand(user.id, pokemonId, input.moveIds),
    );
  }

  @Post(':pokemonId/teach-tm')
  @HttpCode(HttpStatus.NO_CONTENT)
  async teachTm(
    @CurrentUser() user: AuthUser,
    @Param('pokemonId', uuidParamPipe) pokemonId: string,
    @Body({ schema: teachTmInputSchema }) input: TeachTmInput,
  ) {
    await this.commandBus.execute(
      new TeachTmCommand(user.id, pokemonId, input.moveId),
    );
  }

  @Post(':pokemonId/boost')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: useBoostStonesResponseSchema })
  useBoostStones(
    @CurrentUser() user: AuthUser,
    @Param('pokemonId', uuidParamPipe) pokemonId: string,
    @Body({ schema: useBoostStonesInputSchema }) input: UseBoostStonesInput,
  ) {
    return this.commandBus.execute(
      new UseBoostStonesCommand(user.id, pokemonId, input),
    );
  }

  @Post(':pokemonId/evolve')
  @HttpCode(HttpStatus.NO_CONTENT)
  async evolve(
    @CurrentUser() user: AuthUser,
    @Param('pokemonId', uuidParamPipe) pokemonId: string,
    @Body({ schema: evolvePokemonInputSchema }) input: EvolvePokemonInput,
  ) {
    await this.commandBus.execute(
      new EvolvePokemonCommand(user.id, pokemonId, input.speciesEvolutionId),
    );
  }

  @Post(':pokemonId/lock')
  @HttpCode(HttpStatus.NO_CONTENT)
  async setLock(
    @CurrentUser() user: AuthUser,
    @Param('pokemonId', uuidParamPipe) pokemonId: string,
    @Body({ schema: setLockInputSchema }) input: SetLockInput,
  ) {
    await this.commandBus.execute(
      new SetLockCommand(user.id, pokemonId, input.isLocked),
    );
  }

  @Delete(':pokemonId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async release(
    @CurrentUser() user: AuthUser,
    @Param('pokemonId', uuidParamPipe) pokemonId: string,
  ) {
    await this.commandBus.execute(
      new ReleasePokemonCommand(user.id, pokemonId),
    );
  }
}
