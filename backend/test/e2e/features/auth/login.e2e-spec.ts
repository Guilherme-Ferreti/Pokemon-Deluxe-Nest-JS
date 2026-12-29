import { HttpStatus, type INestApplication } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import type { Server } from 'node:http';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { sessions } from '../../../../src/database/schemas/sessions.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { createApp } from '../../support/create-app.js';

const WRONG_CREDENTIALS = {
  email: ['These credentials do not match our records.'],
};

describe('POST /auth/login (e2e)', () => {
  let app: INestApplication<Server>;
  let db: Database;
  let userId: string;
  let testNumber = 0;

  /** Uses a different address in each test, so they don't share a rate limit. */
  const login = (
    overrides: Record<string, unknown> = {},
    ip = `203.0.113.${testNumber}`,
  ) =>
    request(app.getHttpServer())
      .post('/auth/login')
      .set('X-Forwarded-For', ip)
      .send({
        email: 'ash@example.com',
        password: 'Pallet-Town-1996',
        ...overrides,
      });

  beforeAll(async () => {
    ({ app, db } = await createApp());

    const [user] = await db
      .insert(users)
      .values({
        username: 'Ash',
        email: 'ash@example.com',
        money: 1500,
        password: await app.get(PasswordHasher).hash('Pallet-Town-1996'),
      })
      .returning({ id: users.id });
    userId = user.id;
  });

  beforeEach(async () => {
    testNumber++;
    await db.delete(sessions);
  });

  // The other e2e files share this database.
  afterAll(async () => {
    await db.delete(users);
    await app.close();
  });

  it('signs the user in', async () => {
    const { body, headers } = await login().expect(HttpStatus.OK);

    expect(body).toEqual({
      id: userId,
      username: 'Ash',
      email: 'ash@example.com',
      money: 1500,
    });

    await request(app.getHttpServer())
      .get('/pokedex/species')
      .set('Cookie', headers['set-cookie'][0].split(';')[0])
      .expect(HttpStatus.OK);
  });

  it('keeps the cookie after the browser closes only when asked to', async () => {
    const remembered = await login({ remember: true }).expect(HttpStatus.OK);
    const forgotten = await login({ remember: false }).expect(HttpStatus.OK);

    expect(remembered.headers['set-cookie']).toEqual([
      expect.stringContaining('Max-Age=1209600;'),
    ]);
    expect(forgotten.headers['set-cookie']).toEqual([
      expect.stringMatching(/^__Host-sid=[^;]+; Path=\/; HttpOnly; Secure;/),
    ]);
  });

  it.each([
    ['a wrong password', { password: 'wrong-password' }],
    ['an unknown e-mail', { email: 'gary@example.com' }],
  ])('rejects %s with the same error', async (_, overrides) => {
    const { body, headers } = await login(overrides).expect(
      HttpStatus.UNPROCESSABLE_ENTITY,
    );

    expect(body.message).toEqual(WRONG_CREDENTIALS);
    expect(headers['set-cookie']).toBeUndefined();
    expect(await db.$count(sessions)).toBe(0);
  });

  it('rejects invalid fields', async () => {
    const { body } = await login({
      email: 'ash',
      password: '',
      remember: 'yes',
    }).expect(HttpStatus.UNPROCESSABLE_ENTITY);

    expect(Object.keys(body.message).sort()).toEqual([
      'email',
      'password',
      'remember',
    ]);
  });

  it('rejects a request without a body', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .set('X-Forwarded-For', `203.0.113.${testNumber}`)
      .expect(HttpStatus.UNPROCESSABLE_ENTITY);
  });

  it('allows 5 attempts per minute for each e-mail and IP address', async () => {
    const password = 'wrong-password';

    for (let sent = 0; sent < 5; sent++) {
      await login({ password }).expect(HttpStatus.UNPROCESSABLE_ENTITY);
    }

    // The right password, in another case of the e-mail, doesn't get around it.
    await login({ email: 'ASH@example.com' }).expect(
      HttpStatus.TOO_MANY_REQUESTS,
    );

    await login({ email: 'gary@example.com' }).expect(
      HttpStatus.UNPROCESSABLE_ENTITY,
    );
    await login({}, '198.51.100.1').expect(HttpStatus.OK);
  });
});
