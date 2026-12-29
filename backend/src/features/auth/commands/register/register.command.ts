import { Command } from '@nestjs/cqrs';
import type { User } from '../../../../database/schemas/users.schema.js';
import type { RegisterInput } from '../../schemas/inputs/register-input.schema.js';

export class RegisterCommand extends Command<
  Pick<User, 'id' | 'username' | 'email'>
> {
  constructor(public readonly input: RegisterInput) {
    super();
  }
}
