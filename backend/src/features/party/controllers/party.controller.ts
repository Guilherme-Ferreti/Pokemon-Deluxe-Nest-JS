import {
  Body,
  Controller,
  Delete,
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
import { uuidParamPipe } from '../../../common/pipes/uuid-param.pipe.js';
import { getPartyResponseSchema } from '../schemas/responses/get-party-response.schema.js';
import {
  reorderPartyInputSchema,
  type ReorderPartyInput,
} from '../schemas/inputs/reorder-party-input.schema.js';
import {
  swapPokemonInputSchema,
  type SwapPokemonInput,
} from '../schemas/inputs/swap-pokemon-input.schema.js';
import { AddPokemonCommand } from '../commands/add-pokemon/add-pokemon.command.js';
import { GetPartyQuery } from '../queries/get-party/get-party.query.js';
import { RemovePokemonCommand } from '../commands/remove-pokemon/remove-pokemon.command.js';
import { ReorderPartyCommand } from '../commands/reorder-party/reorder-party.command.js';
import { SwapPokemonCommand } from '../commands/swap-pokemon/swap-pokemon.command.js';

@Controller('party')
export class PartyController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: getPartyResponseSchema })
  getParty(@CurrentUser() user: AuthUser) {
    return this.queryBus.execute(new GetPartyQuery(user.id));
  }

  @Post('order')
  @HttpCode(HttpStatus.NO_CONTENT)
  async reorderParty(
    @CurrentUser() user: AuthUser,
    @Body({ schema: reorderPartyInputSchema }) input: ReorderPartyInput,
  ) {
    await this.commandBus.execute(
      new ReorderPartyCommand(user.id, input.pokemonIds),
    );
  }

  @Post('pokemon/swap')
  @HttpCode(HttpStatus.NO_CONTENT)
  async swapPokemon(
    @CurrentUser() user: AuthUser,
    @Body({ schema: swapPokemonInputSchema }) input: SwapPokemonInput,
  ) {
    await this.commandBus.execute(new SwapPokemonCommand(user.id, input));
  }

  @Post('pokemon/:pokemonId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async addPokemon(
    @CurrentUser() user: AuthUser,
    @Param('pokemonId', uuidParamPipe) pokemonId: string,
  ) {
    await this.commandBus.execute(new AddPokemonCommand(user.id, pokemonId));
  }

  @Delete('pokemon/:pokemonId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removePokemon(
    @CurrentUser() user: AuthUser,
    @Param('pokemonId', uuidParamPipe) pokemonId: string,
  ) {
    await this.commandBus.execute(new RemovePokemonCommand(user.id, pokemonId));
  }
}
