import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { FieldValidationException } from '../../../common/exceptions/field-validation.exception.js';
import { settleValidations } from '../../../common/utils/settle-validations.js';
import { users } from '../../../database/schemas/users.schema.js';
import type { Database } from '../../../database/types.js';

@Injectable()
export class RegistrationValidationService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async ensureIsAvailable({
    username,
    email,
  }: {
    username?: string;
    email?: string;
  }) {
    await settleValidations([
      username !== undefined && this.ensureUsernameIsNotTaken(username),
      email !== undefined && this.ensureEmailIsNotTaken(email),
    ]);
  }

  async ensureUsernameIsNotTaken(username: string) {
    const count = await this.db.$count(users, eq(users.username, username));

    if (count > 0)
      throw FieldValidationException.field(
        'username',
        'The given username has already been taken.',
      );
  }

  async ensureEmailIsNotTaken(email: string) {
    const count = await this.db.$count(users, eq(users.email, email));

    if (count > 0)
      throw FieldValidationException.field(
        'email',
        'The given e-mail address has already been taken.',
      );
  }
}
