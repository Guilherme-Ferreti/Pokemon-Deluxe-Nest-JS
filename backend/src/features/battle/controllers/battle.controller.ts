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
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../../auth/session/session-auth.provider.js';
import {
  chooseCombatantInputSchema,
  type ChooseCombatantInput,
} from '../schemas/inputs/choose-combatant-input.schema.js';
import { getBattleResponseSchema } from '../schemas/responses/get-battle-response.schema.js';
import {
  takeTurnInputSchema,
  type TakeTurnInput,
} from '../schemas/inputs/take-turn-input.schema.js';
import {
  throwBallInputSchema,
  type ThrowBallInput,
} from '../schemas/inputs/throw-ball-input.schema.js';
import { ForfeitBattleCommand } from '../commands/forfeit-battle/forfeit-battle.command.js';
import { GetBattleQuery } from '../queries/get-battle/get-battle.query.js';
import { SendOutPokemonCommand } from '../commands/send-out-pokemon/send-out-pokemon.command.js';
import { SwitchPokemonCommand } from '../commands/switch-pokemon/switch-pokemon.command.js';
import { TakeTurnCommand } from '../commands/take-turn/take-turn.command.js';
import { ThrowBallCommand } from '../commands/throw-ball/throw-ball.command.js';

@Controller('battle')
export class BattleController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: getBattleResponseSchema })
  getBattle(@CurrentUser() user: AuthUser) {
    return this.queryBus.execute(new GetBattleQuery(user.id));
  }

  @Post('turn')
  @HttpCode(HttpStatus.NO_CONTENT)
  async takeTurn(
    @CurrentUser() user: AuthUser,
    @Body({ schema: takeTurnInputSchema }) input: TakeTurnInput,
  ) {
    await this.commandBus.execute(new TakeTurnCommand(user.id, input.moveSlot));
  }

  @Post('switch')
  @HttpCode(HttpStatus.NO_CONTENT)
  async switchPokemon(
    @CurrentUser() user: AuthUser,
    @Body({ schema: chooseCombatantInputSchema }) input: ChooseCombatantInput,
  ) {
    await this.commandBus.execute(
      new SwitchPokemonCommand(user.id, input.combatantIndex),
    );
  }

  @Post('send-out')
  @HttpCode(HttpStatus.NO_CONTENT)
  async sendOutPokemon(
    @CurrentUser() user: AuthUser,
    @Body({ schema: chooseCombatantInputSchema }) input: ChooseCombatantInput,
  ) {
    await this.commandBus.execute(
      new SendOutPokemonCommand(user.id, input.combatantIndex),
    );
  }

  @Post('throw-ball')
  @HttpCode(HttpStatus.NO_CONTENT)
  async throwBall(
    @CurrentUser() user: AuthUser,
    @Body({ schema: throwBallInputSchema }) input: ThrowBallInput,
  ) {
    await this.commandBus.execute(
      new ThrowBallCommand(user.id, input.pokeballId),
    );
  }

  @Post('forfeit')
  @HttpCode(HttpStatus.NO_CONTENT)
  async forfeitBattle(@CurrentUser() user: AuthUser) {
    await this.commandBus.execute(new ForfeitBattleCommand(user.id));
  }
}
