import { Injectable } from '@nestjs/common';
import type { RegisterInput } from './schemas/register-input.schema.js';

@Injectable()
export class AuthService {
  async register(_input: RegisterInput) {
    return 'register';
  }
}
