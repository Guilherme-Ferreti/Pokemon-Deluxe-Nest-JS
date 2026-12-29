import { Injectable } from '@nestjs/common';
import { PasswordHasher, SignInService } from '@nestjs/authentication';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Response } from 'express';
import { FieldValidationException } from '../../../common/exceptions/field-validation.exception.js';
import type { Database } from '../../../database/types.js';
import type { LoginInput } from '../schemas/inputs/login-input.schema.js';

@Injectable()
export class LoginService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly passwordHasher: PasswordHasher,
    private readonly signInService: SignInService,
  ) {}

  async verifyCredentials({
    email,
    password,
  }: Pick<LoginInput, 'email' | 'password'>) {
    const found = await this.db.query.users.findFirst({
      where: { email },
      columns: {
        id: true,
        username: true,
        email: true,
        money: true,
        password: true,
      },
    });

    const isValid = await this.passwordHasher.verify(password, found?.password);

    if (!found || !isValid) {
      throw FieldValidationException.field(
        'email',
        'These credentials do not match our records.',
      );
    }

    return {
      id: found.id,
      username: found.username,
      email: found.email,
      money: found.money,
    };
  }

  async signIn(userId: string, remember: boolean, response: Response) {
    const { cookie } = await this.signInService.signIn(userId, {
      method: 'password',
    });

    if (!remember) {
      response.setHeader('Set-Cookie', this.expireOnBrowserClose(cookie));
    }
  }

  private expireOnBrowserClose(cookie: string) {
    return cookie.replace(/ Max-Age=\d+;/, '');
  }
}
