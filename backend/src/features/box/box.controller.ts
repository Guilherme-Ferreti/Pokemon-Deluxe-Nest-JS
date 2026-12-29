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
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../auth/session-auth.provider.js';
import { uuidParamPipe } from '../../common/pipes/uuid-param.pipe.js';
import { getPokemonResponseSchema } from './schemas/get-pokemon-response.schema.js';
import {
  listBoxQuerySchema,
  type ListBoxQuery,
} from './schemas/list-box-query.schema.js';
import { listBoxResponseSchema } from './schemas/list-box-response.schema.js';
import { ActiveMoveSlotPipe } from './pipes/active-move-slot.pipe.js';
import {
  evolveInputSchema,
  type EvolveInput,
} from './schemas/evolve-input.schema.js';
import {
  reorderActiveMovesInputSchema,
  type ReorderActiveMovesInput,
} from './schemas/reorder-active-moves-input.schema.js';
import {
  setActiveMoveInputSchema,
  type SetActiveMoveInput,
} from './schemas/set-active-move-input.schema.js';
import {
  setLockInputSchema,
  type SetLockInput,
} from './schemas/set-lock-input.schema.js';
import {
  teachTmInputSchema,
  type TeachTmInput,
} from './schemas/teach-tm-input.schema.js';
import {
  useBoostStonesInputSchema,
  type UseBoostStonesInput,
} from './schemas/use-boost-stones-input.schema.js';
import { useBoostStonesResponseSchema } from './schemas/use-boost-stones-response.schema.js';
import { BoxEvolveService } from './services/commands/box-evolve.service.js';
import { BoxGetService } from './services/queries/box-get.service.js';
import { BoxListService } from './services/queries/box-list.service.js';
import { BoxReleaseService } from './services/commands/box-release.service.js';
import { BoxReorderActiveMovesService } from './services/commands/box-reorder-active-moves.service.js';
import { BoxSetActiveMoveService } from './services/commands/box-set-active-move.service.js';
import { BoxSetLockService } from './services/commands/box-set-lock.service.js';
import { BoxTeachTmService } from './services/commands/box-teach-tm.service.js';
import { BoxUseBoostStonesService } from './services/commands/box-use-boost-stones.service.js';

@Controller('box')
export class BoxController {
  constructor(
    private readonly boxListService: BoxListService,
    private readonly boxGetService: BoxGetService,
    private readonly boxSetActiveMoveService: BoxSetActiveMoveService,
    private readonly boxReorderActiveMovesService: BoxReorderActiveMovesService,
    private readonly boxTeachTmService: BoxTeachTmService,
    private readonly boxUseBoostStonesService: BoxUseBoostStonesService,
    private readonly boxEvolveService: BoxEvolveService,
    private readonly boxSetLockService: BoxSetLockService,
    private readonly boxReleaseService: BoxReleaseService,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: listBoxResponseSchema })
  listPokemon(
    @CurrentUser() user: AuthUser,
    @Query({ schema: listBoxQuerySchema }) query: ListBoxQuery,
  ) {
    return this.boxListService.listPokemon(user.id, query);
  }

  @Get(':pokemonId')
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: getPokemonResponseSchema })
  getPokemon(
    @CurrentUser() user: AuthUser,
    @Param('pokemonId', uuidParamPipe) pokemonId: string,
  ) {
    return this.boxGetService.getPokemon(user.id, pokemonId);
  }

  @Put(':pokemonId/active-moves/:slot')
  @HttpCode(HttpStatus.NO_CONTENT)
  async setActiveMove(
    @CurrentUser() user: AuthUser,
    @Param('pokemonId', uuidParamPipe) pokemonId: string,
    @Param('slot', ActiveMoveSlotPipe) slot: number,
    @Body({ schema: setActiveMoveInputSchema }) input: SetActiveMoveInput,
  ) {
    await this.boxSetActiveMoveService.setActiveMove(
      user.id,
      pokemonId,
      slot,
      input.moveId,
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
    await this.boxReorderActiveMovesService.reorderActiveMoves(
      user.id,
      pokemonId,
      input.moveIds,
    );
  }

  @Post(':pokemonId/teach-tm')
  @HttpCode(HttpStatus.NO_CONTENT)
  async teachTm(
    @CurrentUser() user: AuthUser,
    @Param('pokemonId', uuidParamPipe) pokemonId: string,
    @Body({ schema: teachTmInputSchema }) input: TeachTmInput,
  ) {
    await this.boxTeachTmService.teachTm(user.id, pokemonId, input.moveId);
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
    return this.boxUseBoostStonesService.useBoostStones(
      user.id,
      pokemonId,
      input,
    );
  }

  @Post(':pokemonId/evolve')
  @HttpCode(HttpStatus.NO_CONTENT)
  async evolve(
    @CurrentUser() user: AuthUser,
    @Param('pokemonId', uuidParamPipe) pokemonId: string,
    @Body({ schema: evolveInputSchema }) input: EvolveInput,
  ) {
    await this.boxEvolveService.evolve(
      user.id,
      pokemonId,
      input.speciesEvolutionId,
    );
  }

  @Post(':pokemonId/lock')
  @HttpCode(HttpStatus.NO_CONTENT)
  async setLock(
    @CurrentUser() user: AuthUser,
    @Param('pokemonId', uuidParamPipe) pokemonId: string,
    @Body({ schema: setLockInputSchema }) input: SetLockInput,
  ) {
    await this.boxSetLockService.setLock(user.id, pokemonId, input.isLocked);
  }

  @Delete(':pokemonId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async release(
    @CurrentUser() user: AuthUser,
    @Param('pokemonId', uuidParamPipe) pokemonId: string,
  ) {
    await this.boxReleaseService.release(user.id, pokemonId);
  }
}
