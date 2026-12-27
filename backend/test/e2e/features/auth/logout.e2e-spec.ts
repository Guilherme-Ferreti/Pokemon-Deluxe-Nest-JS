import { HttpStatus, type INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { sessions } from '../../../../src/database/schemas/sessions.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';

describe('POST /auth/logout (e2e)', () => {
  let app: INestApplication<Server>;
  let db: Database;

  const logout = (cookie = '') =>
    request(app.getHttpServer()).post('/auth/logout').set('Cookie', cookie);

  beforeAll(async () => {
    ({ app, db } = await createApp());
  });

  // The other e2e files share this database.
  afterEach(async () => {
    await db.delete(users);
  });

  afterAll(async () => {
    await app.close();
  });

  it('ends the session and clears the cookie', async () => {
    const { cookie } = await signInAsNewUser(app, db);

    const { headers } = await logout(cookie).expect(HttpStatus.NO_CONTENT);

    expect(headers['set-cookie']).toEqual([
      expect.stringMatching(/^__Host-sid=; Max-Age=0;/),
    ]);
    expect(await db.$count(sessions)).toBe(0);

    await request(app.getHttpServer())
      .get('/pokedex/species')
      .set('Cookie', cookie)
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('succeeds when the user is already signed out', async () => {
    const { cookie } = await signInAsNewUser(app, db);
    await logout(cookie).expect(HttpStatus.NO_CONTENT);

    await logout(cookie).expect(HttpStatus.NO_CONTENT);
    await logout().expect(HttpStatus.NO_CONTENT);
  });

  it('does not let another site sign the user out', async () => {
    const { cookie } = await signInAsNewUser(app, db);

    await logout(cookie)
      .set('Origin', 'https://evil.example')
      .set('Sec-Fetch-Site', 'cross-site');

    expect(await db.$count(sessions)).toBe(1);
  });
});
