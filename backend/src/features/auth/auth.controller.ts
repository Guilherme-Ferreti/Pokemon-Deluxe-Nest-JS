import { Body, Controller, Get, Post } from '@nestjs/common';
import { Public, SignInService } from '@nestjs/authentication';
import { AuthPagesService } from './services/auth-pages.service.js';
import { RegistrationService } from './services/registration.service.js';
import { registerInputSchema } from './schemas/register-input.schema.js';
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
  async register(@Body({ schema: registerInputSchema }) input: RegisterInput) {
    const user = await this.registrationService.register(input);

    await this.signInService.signIn(user.id, { method: 'password' });

    return user;
  }
}
