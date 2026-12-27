import { HttpStatus, type INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import { eq } from 'drizzle-orm';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';
import { insertBoxData } from './box.data.js';

describe('Box (e2e)', () => {
  let app: INestApplication<Server> | undefined;
  let db: Database;
  let signedIn: { userId: string; cookie: string };
  let deleteBoxData: (() => Promise<void>) | undefined;

  const get = (query: Record<string, string> = {}) =>
    request(app!.getHttpServer())
      .get('/box')
      .query(query)
      .set('Cookie', signedIn.cookie);

  const listNames = async (query: Record<string, string>) => {
    const { body } = await get(query).expect(HttpStatus.OK);
    const names = body.data.map(({ name }: { name: string }) => name);

    return { total: body.total, names };
  };

  beforeAll(async () => {
    const created = await createApp();
    app = created.app;
    db = created.db;

    signedIn = await signInAsNewUser(app, db);
    deleteBoxData = await insertBoxData(db, signedIn.userId);
  });

  // The other e2e files share this database.
  afterAll(async () => {
    await deleteBoxData?.();
    if (signedIn) await db.delete(users).where(eq(users.id, signedIn.userId));
    await app?.close();
  });

  it('requires a signed-in user', async () => {
    await request(app!.getHttpServer())
      .get('/box')
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it("lists the user's own Pokémon, last caught first", async () => {
    const { body } = await get().expect(HttpStatus.OK);

    expect(body).toMatchObject({
      currentPage: 1,
      lastPage: 2,
      perPage: 12,
      from: 1,
      to: 12,
      total: 14,
    });
    expect(body.data).toHaveLength(12);
    expect(body.data[0]).toEqual({
      id: expect.any(String),
      name: 'Shiny Boxmew',
      gender: 'genderless',
      frontSprite: 'boxmew-shiny-front.png',
      level: 50,
      experience: 5000,
      inParty: true,
      isOnTradeHold: false,
      species: { slug: 'boxmew', types: ['psychic'] },
      moves: [{ name: 'Box Tackle' }, { name: 'Box Growl' }],
    });
    expect(body.data[1]).toMatchObject({
      name: 'Boxchar',
      isOnTradeHold: true,
      moves: [],
    });
  });

  it('lists the remaining Pokémon on the last page', async () => {
    const { body } = await get({ page: '2' }).expect(HttpStatus.OK);

    expect(body).toMatchObject({ currentPage: 2, from: 13, to: 14 });
    expect(body.data).toHaveLength(2);
  });

  it('returns an empty page past the last one', async () => {
    const { body } = await get({ page: '3' }).expect(HttpStatus.OK);

    expect(body).toMatchObject({ from: null, to: null, total: 14, data: [] });
  });

  it('shows no Pokémon twice when they tie on the sorted value', async () => {
    const pages = await Promise.all(
      ['1', '2'].map((page) => get({ sort: 'level', dir: 'asc', page })),
    );
    const ids = pages.flatMap(({ body }) =>
      body.data.map(({ id }: { id: string }) => id),
    );

    expect(new Set(ids).size).toBe(14);
  });

  it.each([
    ['part of a name in any case', { search: 'OXCH' }, ['Boxchar']],
    ['a wildcard as plain text', { search: '%' }, []],
    ['both types', { types: 'fire,flying' }, ['Boxchar']],
    ['shiny', { traits: 'shiny' }, ['Shiny Boxmew']],
    ['a species trait', { traits: 'mythical' }, ['Shiny Boxmew']],
    ['every trait', { traits: 'shiny,mega' }, []],
    ['generations', { generations: '2,3' }, ['Shiny Boxmew', 'Boxchar']],
    [
      'every filter at once',
      { search: 'box', types: 'psychic', traits: 'shiny', generations: '2' },
      ['Shiny Boxmew'],
    ],
  ])('filters by %s', async (_, query, names) => {
    expect(await listNames(query)).toEqual({ total: names.length, names });
  });

  it.each([
    [{ sort: 'caughtAt', dir: 'asc' }, ['Boxchar', 'Shiny Boxmew']],
    [{ sort: 'level' }, ['Boxchar', 'Shiny Boxmew']],
    [{ sort: 'experience' }, ['Shiny Boxmew', 'Boxchar']],
    [{ sort: 'pokedexOrder', dir: 'asc' }, ['Boxchar', 'Shiny Boxmew']],
  ])('sorts by %o', async (sort, names) => {
    const result = await listNames({ generations: '2,3', ...sort });

    expect(result.names).toEqual(names);
  });

  it('rejects an invalid query', async () => {
    const { body } = await get({ traits: 'strong' }).expect(
      HttpStatus.UNPROCESSABLE_ENTITY,
    );

    expect(body.message).toHaveProperty(['traits.0']);
  });
});
