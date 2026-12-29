import {
  Body,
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
import type { AuthUser } from '../../auth/session/session-auth.provider.js';
import { IncubatorIndexPipe } from '../pipes/incubator-index.pipe.js';
import {
  catchPokemonInputSchema,
  type CatchPokemonInput,
} from '../schemas/inputs/catch-pokemon-input.schema.js';
import { purchaseIncubatorResponseSchema } from '../schemas/responses/purchase-incubator-response.schema.js';
import { hatchEggResponseSchema } from '../schemas/responses/hatch-egg-response.schema.js';
import { catchPokemonResponseSchema } from '../schemas/responses/catch-pokemon-response.schema.js';
import { getNurseryResponseSchema } from '../schemas/responses/get-nursery-response.schema.js';
import { CatchPokemonCommand } from '../commands/catch-pokemon/catch-pokemon.command.js';
import { GetNurseryQuery } from '../queries/get-nursery/get-nursery.query.js';
import { HatchEggCommand } from '../commands/hatch-egg/hatch-egg.command.js';
import { PlaceEggCommand } from '../commands/place-egg/place-egg.command.js';
import { PurchaseIncubatorCommand } from '../commands/purchase-incubator/purchase-incubator.command.js';

@Controller('nursery')
export class NurseryController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: getNurseryResponseSchema })
  getNursery(@CurrentUser() user: AuthUser) {
    return this.queryBus.execute(new GetNurseryQuery(user));
  }

  @Post('incubators/:index/purchase')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: purchaseIncubatorResponseSchema })
  purchaseIncubator(
    @CurrentUser() user: AuthUser,
    @Param('index', IncubatorIndexPipe) index: number,
  ) {
    return this.commandBus.execute(
      new PurchaseIncubatorCommand(user.id, index),
    );
  }

  @Post('incubators/:index/place-egg')
  @HttpCode(HttpStatus.NO_CONTENT)
  async placeEgg(
    @CurrentUser() user: AuthUser,
    @Param('index', IncubatorIndexPipe) index: number,
  ) {
    await this.commandBus.execute(new PlaceEggCommand(user, index));
  }

  @Post('incubators/:index/hatch-egg')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: hatchEggResponseSchema })
  hatchEgg(
    @CurrentUser() user: AuthUser,
    @Param('index', IncubatorIndexPipe) index: number,
  ) {
    return this.commandBus.execute(new HatchEggCommand(user.id, index));
  }

  @Post('incubators/:index/catch-pokemon')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: catchPokemonResponseSchema })
  catchPokemon(
    @CurrentUser() user: AuthUser,
    @Param('index', IncubatorIndexPipe) index: number,
    @Body({ schema: catchPokemonInputSchema }) input: CatchPokemonInput,
  ) {
    return this.commandBus.execute(
      new CatchPokemonCommand(user.id, index, input.pokeballId),
    );
  }
}
