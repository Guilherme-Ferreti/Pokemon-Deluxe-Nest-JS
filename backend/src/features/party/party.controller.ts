import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../auth/session-auth.provider.js';
import { getPartyResponseSchema } from './schemas/get-party-response.schema.js';
import {
  reorderPartyInputSchema,
  type ReorderPartyInput,
} from './schemas/reorder-party-input.schema.js';
import {
  swapPokemonInputSchema,
  type SwapPokemonInput,
} from './schemas/swap-pokemon-input.schema.js';
import { PartyAddPokemonService } from './services/party-add-pokemon.service.js';
import { PartyGetService } from './services/party-get.service.js';
import { PartyRemovePokemonService } from './services/party-remove-pokemon.service.js';
import { PartyReorderService } from './services/party-reorder.service.js';
import { PartySwapPokemonService } from './services/party-swap-pokemon.service.js';

const pokemonIdPipe = new ParseUUIDPipe({
  errorHttpStatusCode: HttpStatus.NOT_FOUND,
});

@Controller('party')
export class PartyController {
  constructor(
    private readonly partyGetService: PartyGetService,
    private readonly partyReorderService: PartyReorderService,
    private readonly partyAddPokemonService: PartyAddPokemonService,
    private readonly partyRemovePokemonService: PartyRemovePokemonService,
    private readonly partySwapPokemonService: PartySwapPokemonService,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: getPartyResponseSchema })
  getParty(@CurrentUser() user: AuthUser) {
    return this.partyGetService.getParty(user.id);
  }

  @Post('order')
  @HttpCode(HttpStatus.NO_CONTENT)
  async reorderParty(
    @CurrentUser() user: AuthUser,
    @Body({ schema: reorderPartyInputSchema }) input: ReorderPartyInput,
  ) {
    await this.partyReorderService.reorderParty(user.id, input.pokemonIds);
  }

  @Post('pokemon/:pokemonId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async addPokemon(
    @CurrentUser() user: AuthUser,
    @Param('pokemonId', pokemonIdPipe) pokemonId: string,
  ) {
    await this.partyAddPokemonService.addPokemon(user.id, pokemonId);
  }

  @Delete('pokemon/:pokemonId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removePokemon(
    @CurrentUser() user: AuthUser,
    @Param('pokemonId', pokemonIdPipe) pokemonId: string,
  ) {
    await this.partyRemovePokemonService.removePokemon(user.id, pokemonId);
  }

  @Post('pokemon/:pokemonId/swap')
  @HttpCode(HttpStatus.NO_CONTENT)
  async swapPokemon(
    @CurrentUser() user: AuthUser,
    @Param('pokemonId', pokemonIdPipe) pokemonId: string,
    @Body({ schema: swapPokemonInputSchema }) input: SwapPokemonInput,
  ) {
    await this.partySwapPokemonService.swapPokemon(
      user.id,
      pokemonId,
      input.leavingPokemonId,
    );
  }
}
