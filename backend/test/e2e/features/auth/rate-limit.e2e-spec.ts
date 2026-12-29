import { HttpStatus, type INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp, startApp } from '../../support/create-app.js';

describe('Rate limits (e2e)', () => {
  let app: INestApplication<Server>;

  /** Sends an invalid request, so that nothing is created. */
  const post = (path: string, ip: string) =>
    request(app.getHttpServer())
      .post(path)
      .set('X-Forwarded-For', ip)
      .send({ username: 'A!' });

  beforeAll(async () => {
    ({ app } = await createApp());
  });

  afterAll(async () => {
    await app?.close();
  });

  it.each(['/auth/register', '/auth/register/validate'])(
    'limits %s to 30 requests per minute per IP address',
    async (path) => {
      for (let sent = 0; sent < 30; sent++) {
        await post(path, '203.0.113.1').expect(HttpStatus.UNPROCESSABLE_ENTITY);
      }

      await post(path, '203.0.113.1').expect(HttpStatus.TOO_MANY_REQUESTS);

      const { headers } = await post(path, '203.0.113.2').expect(
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
      expect(headers['x-ratelimit-limit']).toBe('100');
    },
  );

  it('keeps the limits after a restart', async () => {
    const ip = '203.0.113.3';

    for (let sent = 0; sent < 31; sent++) {
      await post('/auth/register', ip);
    }

    // Not `createApp()`, which empties Redis.
    const restarted = await startApp();

    try {
      await request(restarted.getHttpServer())
        .post('/auth/register')
        .set('X-Forwarded-For', ip)
        .send({ username: 'A!' })
        .expect(HttpStatus.TOO_MANY_REQUESTS);
    } finally {
      await restarted.close();
    }
  });

  it('limits the other routes to 100 requests per minute only', async () => {
    const get = () =>
      request(app.getHttpServer())
        .get('/pokedex/species')
        .set('X-Forwarded-For', '203.0.113.1');

    // Signed out requests count too.
    for (let sent = 0; sent < 100; sent++) {
      const { headers } = await get().expect(HttpStatus.UNAUTHORIZED);
      expect(headers).not.toHaveProperty('x-ratelimit-limit-strict');
    }

    const { headers } = await get().expect(HttpStatus.TOO_MANY_REQUESTS);
    expect(Number(headers['retry-after'])).toBeGreaterThan(0);
  });
});
