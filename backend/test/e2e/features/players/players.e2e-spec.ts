import { HttpStatus, type INestApplication } from '@nestjs/common';
import { eq, like } from 'drizzle-orm';
import type { Server } from 'node:http';
import request from 'supertest';
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';
import { ListingStatus } from '../../../../src/common/types/listing-status.enum.js';
import { Region } from '../../../../src/common/types/region.enum.js';
import { TrainerRole } from '../../../../src/common/types/trainer-role.enum.js';
import { species } from '../../../../src/database/schemas/species.schema.js';
import { tradeListings } from '../../../../src/database/schemas/trade-listings.schema.js';
import { trainerVictories } from '../../../../src/database/schemas/trainer-victories.schema.js';
import { trainers } from '../../../../src/database/schemas/trainers.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';
import { insertBoxPokemonData } from '../box/box-pokemon.data.js';

const HOUR_IN_MS = 60 * 60 * 1000;

describe('Players (e2e)', () => {
  let app: INestApplication<Server> | undefined;
  let db: Database;
  let data: Awaited<ReturnType<typeof insertBoxPokemonData>>;
  let viewer: { userId: string; cookie: string };

  const get = (path = '') =>
    request(app!.getHttpServer())
      .get(`/players${path}`)
      .set('Cookie', viewer.cookie);

  const addPlayers = async (
    usernames: string[],
    attributes: Partial<typeof users.$inferInsert> = {},
  ) => {
    const added = await db
      .insert(users)
      .values(
        usernames.map((username, index) => ({
          username,
          email: `player-${index}-${username.toLowerCase()}@players.test`,
          password: 'not-a-real-hash',
          ...attributes,
        })),
      )
      .returning({ id: users.id });

    return added.map(({ id }) => id);
  };

  const addListing = async (
    userId: string,
    attributes: Partial<typeof tradeListings.$inferInsert> = {},
  ) => {
    const [listing] = await db
      .insert(tradeListings)
      .values({
        userId,
        pokemonId: await data.addPokemon(userId),
        fee: 500,
        expiresAt: new Date(Date.now() + HOUR_IN_MS),
        ...attributes,
      })
      .returning({ id: tradeListings.id });

    return listing.id;
  };

  const usernamesFor = async (query: string) => {
    const { body } = await get(`?${query}`).expect(HttpStatus.OK);

    return body.data.map(({ username }: { username: string }) => username);
  };

  beforeAll(async () => {
    const created = await createApp();
    app = created.app;
    db = created.db;
  });

  beforeEach(async () => {
    viewer = await signInAsNewUser(app!, db);
    data = await insertBoxPokemonData(db);
  });

  afterEach(async () => {
    await db.delete(trainers).where(like(trainers.slug, 'player-test-%'));
    await db.delete(users).where(like(users.email, '%@players.test'));
    await db.delete(users).where(eq(users.id, viewer.userId));
    await data.deleteBoxPokemonData();
  });

  afterAll(async () => {
    await app?.close();
  });

  it.each(['', '/Misty'])(
    'requires a session to get /players%s',
    async (path) => {
      await request(app!.getHttpServer())
        .get(`/players${path}`)
        .expect(HttpStatus.UNAUTHORIZED);
    },
  );

  it('lists the newest players first', async () => {
    const [mistyId] = await addPlayers(['Misty'], {
      createdAt: new Date('2099-03-10T09:00:00Z'),
    });
    await addPlayers(['Brock'], {
      createdAt: new Date('2099-03-11T09:00:00Z'),
    });

    const { body } = await get().expect(HttpStatus.OK);

    expect(body.data[0].username).toBe('Brock');
    expect(body.data[1]).toEqual({
      id: mistyId,
      username: 'Misty',
      joinedAt: '2099-03-10T09:00:00.000Z',
      pokedexPercentage: 0,
    });
  });

  it('finds players by any part of the username, sorted by username', async () => {
    await addPlayers(['Dash_99', 'Ashley', 'ASH', 'Misty']);

    expect(await usernamesFor('search=%20aSh%20')).toEqual([
      'ASH',
      'Ashley',
      'Dash_99',
    ]);
  });

  it('treats wildcards in a search as plain characters', async () => {
    await addPlayers(['Dash_99', 'Dash199']);

    expect(await usernamesFor('search=h_9')).toEqual(['Dash_99']);
    expect(await usernamesFor('search=%25')).toEqual([]);
  });

  it('lists 20 players per page', async () => {
    await addPlayers(
      Array.from({ length: 21 }, (_, index) => `Paged_${index + 10}`),
    );

    const { body } = await get('?search=paged&page=2').expect(HttpStatus.OK);

    expect(body).toMatchObject({ total: 21, currentPage: 2, lastPage: 2 });
    expect(body.data).toMatchObject([{ username: 'Paged_30' }]);
  });

  it('counts each species of a player once in the Pokédex percentage', async () => {
    const [playerId] = await addPlayers(['Collector']);
    const speciesCount = await db.$count(species);

    await data.addPokemon(playerId);
    await data.addPokemon(playerId);

    const { body } = await get('?search=collector').expect(HttpStatus.OK);

    expect(body.data[0].pokedexPercentage).toBe(
      Math.round((1 / speciesCount) * 100),
    );
  });

  it.each(['?page=0', `?search=${'a'.repeat(51)}`])(
    'refuses %s',
    async (query) => {
      await get(query).expect(HttpStatus.UNPROCESSABLE_ENTITY);
    },
  );

  it('gives 404 for an unknown player', async () => {
    await get('/Nobody').expect(HttpStatus.NOT_FOUND);
  });

  it('tells usernames that differ only in case apart', async () => {
    const [lowerId, upperId] = await addPlayers(['johndoe', 'Johndoe']);

    const { body: lower } = await get('/johndoe').expect(HttpStatus.OK);
    const { body: upper } = await get('/Johndoe').expect(HttpStatus.OK);

    expect(lower).toMatchObject({ id: lowerId, username: 'johndoe' });
    expect(upper).toMatchObject({ id: upperId, username: 'Johndoe' });
    await get('/JOHNDOE').expect(HttpStatus.NOT_FOUND);
  });

  it("shows another player's profile", async () => {
    const [playerId, otherId] = await addPlayers(['Misty', 'Brock'], {
      createdAt: new Date('2026-03-10T09:00:00Z'),
      bestTowerFloor: 37,
      money: 500,
    });

    await data.addPokemon(playerId, { isShiny: true });
    await data.addPokemon(otherId, { isShiny: true });

    const open = await addListing(playerId);
    await addListing(playerId, { status: ListingStatus.Cancelled });
    await addListing(playerId, { expiresAt: new Date(Date.now() - 1000) });
    await addListing(otherId);

    const [boulder, cascade] = await db
      .insert(trainers)
      .values(
        ['Boulder', 'Cascade'].map((name, index) => ({
          slug: `player-test-${name.toLowerCase()}`,
          name,
          trainerClass: 'Leader',
          role: TrainerRole.GymLeader,
          region: Region.Kanto,
          badgeName: `${name} Badge`,
          position: index + 1,
          payout: 100,
        })),
      )
      .returning({ id: trainers.id });

    await db.insert(trainerVictories).values([
      { userId: playerId, trainerId: boulder.id, firstWonAt: new Date() },
      { userId: otherId, trainerId: cascade.id, firstWonAt: new Date() },
    ]);

    const speciesCount = await db.$count(species);
    const { body } = await get('/Misty').expect(HttpStatus.OK);

    expect(body).toEqual({
      id: playerId,
      username: 'Misty',
      joinedAt: '2026-03-10T09:00:00.000Z',
      isOwnProfile: false,
      pokedexCount: 1,
      speciesCount,
      pokedexPercentage: Math.round((1 / speciesCount) * 100),
      shinyCount: 1,
      bestTowerFloor: 37,
      regions: expect.any(Array),
      listings: [expect.any(Object)],
    });
    expect(body.regions).toHaveLength(Object.values(Region).length);
    expect(body.regions[0]).toEqual({
      region: 'kanto',
      badges: [
        { name: 'Boulder Badge', isEarned: true },
        { name: 'Cascade Badge', isEarned: false },
      ],
      hasBeatenEliteFour: false,
      isChampion: false,
    });
    expect(body.listings[0]).toMatchObject({
      id: open,
      sellerUsername: 'Misty',
      pendingOfferCount: 0,
      pokemon: { name: 'Viewmon' },
    });
  });

  it('marks the own profile', async () => {
    const { body } = await get('/Signed_In').expect(HttpStatus.OK);

    expect(body).toMatchObject({
      isOwnProfile: true,
      pokedexCount: 0,
      shinyCount: 0,
      bestTowerFloor: 0,
      listings: [],
    });
  });
});
