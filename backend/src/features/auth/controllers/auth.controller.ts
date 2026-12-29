import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  Authenticate,
  CurrentUser,
  Public,
  SignInService,
} from '@nestjs/authentication';
import type { Response } from 'express';
import { StrictRateLimit } from '../../../common/decorators/strict-rate-limit.decorator.js';
import { GuestOnly } from '../decorators/guest-only.decorator.js';
import { LoginRateLimit } from '../decorators/login-rate-limit.decorator.js';
import { RegisterCommand } from '../commands/register/register.command.js';
import { ListLayoutSpritesQuery } from '../queries/list-layout-sprites/list-layout-sprites.query.js';
import { ListStarterRegionsQuery } from '../queries/list-starter-regions/list-starter-regions.query.js';
import { LoginService } from '../services/login.service.js';
import {
  RegisterInputPipe,
  PartialRegisterInputPipe,
} from '../pipes/register-input.pipe.js';
import {
  loginInputSchema,
  type LoginInput,
} from '../schemas/inputs/login-input.schema.js';
import type { RegisterInput } from '../schemas/inputs/register-input.schema.js';
import type { AuthUser } from '../session/session-auth.provider.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    private readonly loginService: LoginService,
    private readonly signInService: SignInService,
  ) {}

  @Get('starters')
  @Public()
  listStarterRegions() {
    return this.queryBus.execute(new ListStarterRegionsQuery());
  }

  @Get('layout-sprites')
  @Public()
  listLayoutSprites() {
    return this.queryBus.execute(new ListLayoutSpritesQuery());
  }

  @Get('session')
  @Authenticate({ optional: true })
  getSession(@CurrentUser() user: AuthUser | null) {
    return {
      user: user && {
        id: user.id,
        username: user.username,
        email: user.email,
        money: user.money,
      },
    };
  }

  @Post('login')
  @GuestOnly()
  @LoginRateLimit()
  @HttpCode(HttpStatus.OK)
  async login(
    @Body({ schema: loginInputSchema }) input: LoginInput,
    @Res({ passthrough: true }) response: Response,
  ) {
    const user = await this.loginService.verifyCredentials(input);

    await this.loginService.signIn(user.id, input.remember, response);

    return user;
  }

  @Post('logout')
  @Public()
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout() {
    await this.signInService.signOut();
  }

  @Post('register')
  @GuestOnly()
  @StrictRateLimit()
  register(@Body(RegisterInputPipe) input: RegisterInput) {
    return this.commandBus.execute(new RegisterCommand(input));
  }

  @Post('register/validate')
  @GuestOnly()
  @StrictRateLimit()
  @HttpCode(HttpStatus.NO_CONTENT)
  validateRegistration(@Body(PartialRegisterInputPipe) _input: unknown) {
    //
  }
}
