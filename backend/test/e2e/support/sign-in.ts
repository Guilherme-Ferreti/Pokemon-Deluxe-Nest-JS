import type { INestApplication } from '@nestjs/common';
import { SessionService } from '@nestjs/authentication';
import { users } from '../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../src/database/types.js';

/** Creates a user with a live session, and returns the `Cookie` header for it. */
export async function signInAsNewUser(app: INestApplication, db: Database) {
  const [user] = await db
    .insert(users)
    .values({
      username: 'Signed_In',
      email: 'signed-in@example.com',
      password: 'not-a-real-hash',
    })
    .returning({ id: users.id });

  const { cookie } = await app.get(SessionService).create(user.id);

  return { userId: user.id, cookie: cookie.split(';')[0] };
}
