import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import {
  Authenticate,
  CurrentUser,
  Public,
  SignInService,
} from '@nestjs/authentication';
import type { Response } from 'express';
import { StrictRateLimit } from '../../common/decorators/strict-rate-limit.decorator.js';
import { GuestOnly } from './decorators/guest-only.decorator.js';
import { LoginRateLimit } from './decorators/login-rate-limit.decorator.js';
import { AuthPagesService } from './services/auth-pages.service.js';
import { LoginService } from './services/login.service.js';
import { RegistrationService } from './services/registration.service.js';
import {
  RegisterInputPipe,
  PartialRegisterInputPipe,
} from './pipes/register-input.pipe.js';
import {
  loginInputSchema,
  type LoginInput,
} from './schemas/login-input.schema.js';
import type { RegisterInput } from './schemas/register-input.schema.js';
import type { AuthUser } from './session-auth.provider.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authPagesService: AuthPagesService,
    private readonly loginService: LoginService,
    private readonly registrationService: RegistrationService,
    private readonly signInService: SignInService,
  ) {}

  @Get('starters')
  @Public()
  listStarterRegions() {
    return this.authPagesService.listStarterRegions();
  }

  @Get('layout-sprites')
  @Public()
  listLayoutSprites() {
    return this.authPagesService.listLayoutSprites();
  }

  @Get('session')
  @Authenticate({ optional: true })
  getSession(@CurrentUser() user: AuthUser | null) {
    return {
      user: user && {
        id: user.id,
        name: user.name,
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
    return this.registrationService.register(input);
  }

  @Post('register/validate')
  @GuestOnly()
  @StrictRateLimit()
  @HttpCode(HttpStatus.NO_CONTENT)
  validateRegistration(@Body(PartialRegisterInputPipe) _input: unknown) {
    //
  }
}
