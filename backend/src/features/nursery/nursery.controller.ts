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
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../auth/session-auth.provider.js';
import { IncubatorIndexPipe } from './pipes/incubator-index.pipe.js';
import {
  catchPokemonInputSchema,
  type CatchPokemonInput,
} from './schemas/catch-pokemon-input.schema.js';
import { purchaseIncubatorResponseSchema } from './schemas/purchase-incubator-response.schema.js';
import { hatchEggResponseSchema } from './schemas/hatch-egg-response.schema.js';
import { catchPokemonResponseSchema } from './schemas/catch-pokemon-response.schema.js';
import { getNurseryResponseSchema } from './schemas/get-nursery-response.schema.js';
import { NurseryCatchPokemonService } from './services/nursery-catch-pokemon.service.js';
import { NurseryGetService } from './services/nursery-get.service.js';
import { NurseryHatchEggService } from './services/nursery-hatch-egg.service.js';
import { NurseryPlaceEggService } from './services/nursery-place-egg.service.js';
import { NurseryPurchaseIncubatorService } from './services/nursery-purchase-incubator.service.js';

@Controller('nursery')
export class NurseryController {
  constructor(
    private readonly nurseryGetService: NurseryGetService,
    private readonly nurseryPurchaseIncubatorService: NurseryPurchaseIncubatorService,
    private readonly nurseryPlaceEggService: NurseryPlaceEggService,
    private readonly nurseryHatchEggService: NurseryHatchEggService,
    private readonly nurseryCatchPokemonService: NurseryCatchPokemonService,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: getNurseryResponseSchema })
  getNursery(@CurrentUser() user: AuthUser) {
    return this.nurseryGetService.getNursery(user);
  }

  @Post('incubators/:index/purchase')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: purchaseIncubatorResponseSchema })
  purchaseIncubator(
    @CurrentUser() user: AuthUser,
    @Param('index', IncubatorIndexPipe) index: number,
  ) {
    return this.nurseryPurchaseIncubatorService.purchaseIncubator(
      user.id,
      index,
    );
  }

  @Post('incubators/:index/place-egg')
  @HttpCode(HttpStatus.NO_CONTENT)
  async placeEgg(
    @CurrentUser() user: AuthUser,
    @Param('index', IncubatorIndexPipe) index: number,
  ) {
    await this.nurseryPlaceEggService.placeEgg(user, index);
  }

  @Post('incubators/:index/hatch-egg')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: hatchEggResponseSchema })
  hatchEgg(
    @CurrentUser() user: AuthUser,
    @Param('index', IncubatorIndexPipe) index: number,
  ) {
    return this.nurseryHatchEggService.hatchEgg(user.id, index);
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
    return this.nurseryCatchPokemonService.catchPokemon(
      user.id,
      index,
      input.pokeballId,
    );
  }
}
