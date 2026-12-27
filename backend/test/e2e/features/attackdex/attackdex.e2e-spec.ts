import { HttpStatus, type INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import { eq } from 'drizzle-orm';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';
import { insertAttackdexData } from './attackdex.data.js';

describe('Attackdex (e2e)', () => {
  let app: INestApplication<Server> | undefined;
  let db: Database;
  let deleteMoves: (() => Promise<void>) | undefined;
  let signedIn: { userId: string; cookie: string };

  const get = (query: Record<string, string> = {}) =>
    request(app!.getHttpServer())
      .get('/attackdex/moves')
      .query({ search: 'attackdex', ...query })
      .set('Cookie', signedIn.cookie);

  const listNames = async (query: Record<string, string>) => {
    const { body } = await get(query).expect(HttpStatus.OK);

    return body.data.map(({ name }: { name: string }) =>
      name.replace('Attackdex ', ''),
    );
  };

  beforeAll(async () => {
    const created = await createApp();
    app = created.app;
    db = created.db;
    deleteMoves = await insertAttackdexData(db);
    signedIn = await signInAsNewUser(app, db);
  });

  // The other e2e files share this database.
  afterAll(async () => {
    await deleteMoves?.();
    if (signedIn) await db.delete(users).where(eq(users.id, signedIn.userId));
    await app?.close();
  });

  it('requires a signed-in user', async () => {
    await request(app!.getHttpServer())
      .get('/attackdex/moves')
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('lists the first page by name', async () => {
    const { body } = await get().expect(HttpStatus.OK);

    expect(body).toMatchObject({
      currentPage: 1,
      lastPage: 2,
      perPage: 50,
      from: 1,
      to: 50,
      total: 55,
    });
    expect(body.data).toHaveLength(50);
    expect(body.data[4]).toEqual({
      id: expect.any(String),
      name: 'Attackdex Flame',
      type: 'fire',
      category: 'damage-ailment',
      power: 90,
      accuracy: 100,
      ailment: 'burn',
      ailmentChance: 10,
      flinchChance: null,
      isZMove: false,
      isDynamaxMove: false,
    });
  });

  it('lists the remaining moves on the last page', async () => {
    const { body } = await get({ page: '2' }).expect(HttpStatus.OK);

    expect(body).toMatchObject({ currentPage: 2, from: 51, to: 55 });
    expect(body.data.at(-1).name).toBe('Filler Attackdex 50');
  });

  it.each([
    ['part of a name in any case', { search: 'DEX FLA' }, ['Flame']],
    ['a wildcard as plain text', { search: '%' }, []],
    [
      'any of the types',
      { types: 'fire,dark,flying' },
      ['Airstream', 'Bite', 'Flame'],
    ],
    ['any of the ailments', { ailments: 'burn,sleep' }, ['Dream', 'Flame']],
    ['Z-Moves', { traits: 'z-move' }, ['Catastropika']],
    [
      'any of the traits',
      { traits: 'z-move,dynamax-move' },
      ['Airstream', 'Catastropika'],
    ],
    [
      'every filter at once',
      { types: 'fire,psychic', ailments: 'sleep' },
      ['Dream'],
    ],
    ['filters no move meets', { types: 'fire', traits: 'z-move' }, []],
  ])('filters by %s', async (_, query, names) => {
    expect(await listNames(query)).toEqual(names);
  });

  it.each([
    [{ dir: 'desc' }, ['Flame', 'Dream', 'Catastropika', 'Bite', 'Airstream']],
    [
      { sort: 'power' },
      ['Dream', 'Bite', 'Flame', 'Airstream', 'Catastropika'],
    ],
    [
      { sort: 'power', dir: 'desc' },
      ['Catastropika', 'Airstream', 'Flame', 'Bite', 'Dream'],
    ],
    [
      { sort: 'accuracy' },
      ['Dream', 'Bite', 'Airstream', 'Catastropika', 'Flame'],
    ],
    [
      { sort: 'ailmentChance' },
      ['Airstream', 'Bite', 'Catastropika', 'Flame', 'Dream'],
    ],
    [
      { sort: 'flinchChance', dir: 'desc' },
      ['Bite', 'Airstream', 'Catastropika', 'Dream', 'Flame'],
    ],
  ])('sorts by %o, with empty values as the lowest', async (sort, names) => {
    const types = 'fire,dark,psychic,electric,flying';

    expect(await listNames({ types, ...sort })).toEqual(names);
  });

  it('rejects an invalid query', async () => {
    const { body } = await get({ ailments: 'love' }).expect(
      HttpStatus.UNPROCESSABLE_ENTITY,
    );

    expect(body.message).toHaveProperty(['ailments.0']);
  });
});
