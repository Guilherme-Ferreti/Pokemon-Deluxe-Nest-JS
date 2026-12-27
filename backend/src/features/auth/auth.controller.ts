import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { Public, SignInService } from '@nestjs/authentication';
import { StrictRateLimit } from '../../common/decorators/strict-rate-limit.decorator.js';
import { AuthPagesService } from './services/auth-pages.service.js';
import { RegistrationService } from './services/registration.service.js';
import {
  RegisterInputPipe,
  PartialRegisterInputPipe,
} from './pipes/register-input.pipe.js';
import type { RegisterInput } from './schemas/register-input.schema.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authPagesService: AuthPagesService,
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

  @Post('register')
  @Public()
  @StrictRateLimit()
  async register(@Body(RegisterInputPipe) input: RegisterInput) {
    const user = await this.registrationService.register(input);

    await this.signInService.signIn(user.id, { method: 'password' });

    return user;
  }

  @Post('register/validate')
  @Public()
  @StrictRateLimit()
  @HttpCode(HttpStatus.NO_CONTENT)
  validateRegistration(@Body(PartialRegisterInputPipe) _input: unknown) {
    //
  }
}
