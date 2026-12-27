import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq, sql } from 'drizzle-orm';
import { FieldValidationException } from '../../../common/exceptions/field-validation.exception.js';
import { settleValidations } from '../../../common/utils/settle-validations.js';
import { users } from '../../../database/schemas/users.schema.js';
import type { Database } from '../../../database/types.js';

@Injectable()
export class RegistrationValidationService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async ensureIsAvailable({ name, email }: { name?: string; email?: string }) {
    await settleValidations([
      name !== undefined && this.ensureNameIsNotTaken(name),
      email !== undefined && this.ensureEmailIsNotTaken(email),
    ]);
  }

  async ensureNameIsNotTaken(name: string) {
    const count = await this.db.$count(
      users,
      eq(sql`lower(${users.name})`, name.toLowerCase()),
    );

    if (count > 0)
      throw FieldValidationException.field(
        'name',
        'The given name has already been taken.',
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
