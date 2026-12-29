import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  SessionCookieProvider,
  type SessionRecord,
} from '@nestjs/authentication';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { User } from '../../../database/schemas/users.schema.js';
import type { Database } from '../../../database/types.js';

export type AuthUser = Omit<User, 'password'>;

@Injectable()
export class SessionAuth extends SessionCookieProvider<AuthUser> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  async validate(session: SessionRecord) {
    const user = await this.db.query.users.findFirst({
      where: { id: session.userId },
      columns: { password: false },
    });

    return user ?? null;
  }
}
