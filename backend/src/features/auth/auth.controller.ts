import { Body, Controller, Post } from '@nestjs/common';
import { Public, SignInService } from '@nestjs/authentication';
import { RegistrationService } from './registration.service.js';
import { registerInputSchema } from './schemas/register-input.schema.js';
import type { RegisterInput } from './schemas/register-input.schema.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly registrationService: RegistrationService,
    private readonly signInService: SignInService,
  ) {}

  @Post('register')
  @Public()
  async register(@Body({ schema: registerInputSchema }) input: RegisterInput) {
    const user = await this.registrationService.register(input);

    await this.signInService.signIn(user.id, { method: 'password' });

    return user;
  }
}
