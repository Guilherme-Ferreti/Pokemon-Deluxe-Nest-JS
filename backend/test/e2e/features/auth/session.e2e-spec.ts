import { HttpStatus, type INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { sessions } from '../../../../src/database/schemas/sessions.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';

const GUEST_ROUTES = [
  '/auth/login',
  '/auth/register',
  '/auth/register/validate',
];

describe('Signed-in state (e2e)', () => {
  let app: INestApplication<Server>;
  let db: Database;
  let userId: string;
  let cookie: string;

  beforeAll(async () => {
    ({ app, db } = await createApp());
    ({ userId, cookie } = await signInAsNewUser(app, db));
  });

  // The other e2e files share this database.
  afterAll(async () => {
    await db.delete(users);
    await app.close();
  });

  describe('GET /auth/session', () => {
    const getSession = (cookie = '') =>
      request(app.getHttpServer()).get('/auth/session').set('Cookie', cookie);

    it('returns the signed-in user, without private data', async () => {
      const { body } = await getSession(cookie).expect(HttpStatus.OK);

      expect(body).toEqual({
        user: {
          id: userId,
          username: 'Signed_In',
          email: 'signed-in@example.com',
          money: 0,
        },
      });
    });

    it.each([
      ['no cookie', ''],
      ['an unknown session', `__Host-sid=${'a'.repeat(43)}`],
    ])('returns no user for %s', async (_, cookie) => {
      const { body } = await getSession(cookie).expect(HttpStatus.OK);

      expect(body).toEqual({ user: null });
    });
  });

  it.each(GUEST_ROUTES)('refuses signed-in users on %s', async (path) => {
    await request(app.getHttpServer())
      .post(path)
      .set('Cookie', cookie)
      .send({})
      .expect(HttpStatus.FORBIDDEN);

    expect(await db.$count(sessions)).toBe(1);
  });

  it.each(GUEST_ROUTES.slice(0, 2))('lets guests reach %s', async (path) => {
    await request(app.getHttpServer())
      .post(path)
      .send({})
      .expect(HttpStatus.UNPROCESSABLE_ENTITY);
  });
});
