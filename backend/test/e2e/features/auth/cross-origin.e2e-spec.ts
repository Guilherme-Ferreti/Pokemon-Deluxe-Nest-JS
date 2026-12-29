import { HttpStatus, type INestApplication } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import type { Server } from 'node:http';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { createApp } from '../../support/create-app.js';

const FRONTEND = 'http://localhost:5173';
const OTHER_SITE = 'https://evil.example';

describe('Requests from another origin (e2e)', () => {
  let app: INestApplication<Server>;
  let db: Database;

  /** Logs in the way a browser on `origin` would. */
  const loginFrom = (origin: string, site: string) =>
    request(app.getHttpServer())
      .post('/auth/login')
      .set('Origin', origin)
      .set('Sec-Fetch-Site', site)
      .send({ email: 'misty@example.com', password: 'Cerulean-City-1996' });

  beforeAll(async () => {
    ({ app, db } = await createApp());

    await db.insert(users).values({
      username: 'Misty',
      email: 'misty@example.com',
      password: await app.get(PasswordHasher).hash('Cerulean-City-1996'),
    });
  });

  // The other e2e files share this database.
  afterAll(async () => {
    await db.delete(users);
    await app.close();
  });

  it('answers the preflight request of the frontend', async () => {
    const { headers } = await request(app.getHttpServer())
      .options('/auth/login')
      .set('Origin', FRONTEND)
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type')
      .expect(HttpStatus.NO_CONTENT);

    expect(headers).toMatchObject({
      'access-control-allow-origin': FRONTEND,
      'access-control-allow-credentials': 'true',
      'access-control-allow-headers': 'content-type',
    });
  });

  it('lets the frontend sign the user in', async () => {
    const { headers } = await loginFrom(FRONTEND, 'same-site').expect(
      HttpStatus.OK,
    );

    expect(headers['access-control-allow-origin']).toBe(FRONTEND);
    expect(headers['set-cookie']).toHaveLength(1);
  });

  it('does not let another site read responses or sign in', async () => {
    const { headers } = await loginFrom(OTHER_SITE, 'cross-site').expect(
      HttpStatus.FORBIDDEN,
    );

    expect(headers['access-control-allow-origin']).not.toBe(OTHER_SITE);
    expect(headers['set-cookie']).toBeUndefined();
  });
});
