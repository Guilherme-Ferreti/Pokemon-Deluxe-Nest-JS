import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../auth/session-auth.provider.js';
import {
  chooseCombatantInputSchema,
  type ChooseCombatantInput,
} from './schemas/choose-combatant-input.schema.js';
import { getBattleResponseSchema } from './schemas/get-battle-response.schema.js';
import {
  takeTurnInputSchema,
  type TakeTurnInput,
} from './schemas/take-turn-input.schema.js';
import {
  throwBallInputSchema,
  type ThrowBallInput,
} from './schemas/throw-ball-input.schema.js';
import { BattleForfeitService } from './services/battle-forfeit.service.js';
import { BattleGetService } from './services/battle-get.service.js';
import { BattleSendOutPokemonService } from './services/battle-send-out-pokemon.service.js';
import { BattleSwitchPokemonService } from './services/battle-switch-pokemon.service.js';
import { BattleTakeTurnService } from './services/battle-take-turn.service.js';
import { BattleThrowBallService } from './services/battle-throw-ball.service.js';

@Controller('battle')
export class BattleController {
  constructor(
    private readonly battleGetService: BattleGetService,
    private readonly battleTakeTurnService: BattleTakeTurnService,
    private readonly battleSwitchPokemonService: BattleSwitchPokemonService,
    private readonly battleSendOutPokemonService: BattleSendOutPokemonService,
    private readonly battleThrowBallService: BattleThrowBallService,
    private readonly battleForfeitService: BattleForfeitService,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: getBattleResponseSchema })
  getBattle(@CurrentUser() user: AuthUser) {
    return this.battleGetService.getBattle(user.id);
  }

  @Post('turn')
  @HttpCode(HttpStatus.NO_CONTENT)
  async takeTurn(
    @CurrentUser() user: AuthUser,
    @Body({ schema: takeTurnInputSchema }) input: TakeTurnInput,
  ) {
    await this.battleTakeTurnService.takeTurn(user.id, input.moveSlot);
  }

  @Post('switch')
  @HttpCode(HttpStatus.NO_CONTENT)
  async switchPokemon(
    @CurrentUser() user: AuthUser,
    @Body({ schema: chooseCombatantInputSchema }) input: ChooseCombatantInput,
  ) {
    await this.battleSwitchPokemonService.switchPokemon(
      user.id,
      input.combatantIndex,
    );
  }

  @Post('send-out')
  @HttpCode(HttpStatus.NO_CONTENT)
  async sendOutPokemon(
    @CurrentUser() user: AuthUser,
    @Body({ schema: chooseCombatantInputSchema }) input: ChooseCombatantInput,
  ) {
    await this.battleSendOutPokemonService.sendOutPokemon(
      user.id,
      input.combatantIndex,
    );
  }

  @Post('throw-ball')
  @HttpCode(HttpStatus.NO_CONTENT)
  async throwBall(
    @CurrentUser() user: AuthUser,
    @Body({ schema: throwBallInputSchema }) input: ThrowBallInput,
  ) {
    await this.battleThrowBallService.throwBall(user.id, input.pokeballId);
  }

  @Post('forfeit')
  @HttpCode(HttpStatus.NO_CONTENT)
  async forfeitBattle(@CurrentUser() user: AuthUser) {
    await this.battleForfeitService.forfeitBattle(user.id);
  }
}
