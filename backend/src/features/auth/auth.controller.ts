import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import type { Response } from 'express';
import { StrictRateLimit } from '../../common/decorators/strict-rate-limit.decorator.js';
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

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authPagesService: AuthPagesService,
    private readonly loginService: LoginService,
    private readonly registrationService: RegistrationService,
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

  @Post('login')
  @Public()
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

  @Post('register')
  @Public()
  @StrictRateLimit()
  register(@Body(RegisterInputPipe) input: RegisterInput) {
    return this.registrationService.register(input);
  }

  @Post('register/validate')
  @Public()
  @StrictRateLimit()
  @HttpCode(HttpStatus.NO_CONTENT)
  validateRegistration(@Body(PartialRegisterInputPipe) _input: unknown) {
    //
  }
}
