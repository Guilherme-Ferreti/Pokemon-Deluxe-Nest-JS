import { HttpStatus, type INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { pokeballs } from '../../../../src/database/schemas/pokeballs.schema.js';
import { species } from '../../../../src/database/schemas/species.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { PokeballType } from '../../../../src/common/types/pokeball-type.enum.js';
import { eq } from 'drizzle-orm';
import { createApp } from '../../support/create-app.js';
import { buildSpecies } from '../pokedex/pokedex.data.js';

const FRONTEND = 'http://localhost:5173';
const OTHER_SITE = 'https://evil.example';

describe('Requests from another origin (e2e)', () => {
  let app: INestApplication<Server>;
  let db: Database;

  /** Registers the way a browser on `origin` would. */
  const registerFrom = (origin: string, site: string) =>
    request(app.getHttpServer())
      .post('/auth/register')
      .set('Origin', origin)
      .set('Sec-Fetch-Site', site)
      .send({
        name: 'Misty',
        email: 'misty@example.com',
        password: 'Cerulean-City-1996',
        passwordConfirmation: 'Cerulean-City-1996',
        starter: 'squirtle',
      });

  beforeAll(async () => {
    ({ app, db } = await createApp());

    await db.insert(species).values(buildSpecies('Squirtle', 7));
    await db.insert(pokeballs).values({
      slug: 'poke-ball',
      name: 'Poké Ball',
      description: 'A ball.',
      type: PokeballType.Standard,
      catchRateMultiplier: 1,
    });
  });

  afterEach(async () => {
    await db.delete(users);
  });

  // The other e2e files share this database.
  afterAll(async () => {
    await db.delete(species).where(eq(species.slug, 'squirtle'));
    await db.delete(pokeballs).where(eq(pokeballs.slug, 'poke-ball'));
    await app.close();
  });

  it('answers the preflight request of the frontend', async () => {
    const { headers } = await request(app.getHttpServer())
      .options('/auth/register')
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

  it('lets the frontend register, and signs the user in', async () => {
    const { headers } = await registerFrom(FRONTEND, 'same-site').expect(
      HttpStatus.CREATED,
    );

    expect(headers['access-control-allow-origin']).toBe(FRONTEND);
    expect(headers['set-cookie']).toHaveLength(1);
  });

  it('does not let another site read responses or sign in', async () => {
    const { headers } = await registerFrom(OTHER_SITE, 'cross-site').expect(
      HttpStatus.FORBIDDEN,
    );

    expect(headers['access-control-allow-origin']).not.toBe(OTHER_SITE);
    expect(headers['set-cookie']).toBeUndefined();
  });
});
