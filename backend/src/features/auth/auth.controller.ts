import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { registerInputSchema } from './schemas/register-input.schema.js';
import type { RegisterInput } from './schemas/register-input.schema.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body({ schema: registerInputSchema }) input: RegisterInput) {
    return this.authService.register(input);
  }
}
