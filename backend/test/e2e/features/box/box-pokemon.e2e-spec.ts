import { HttpStatus, type INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import { eq } from 'drizzle-orm';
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
import { PokemonGender } from '../../../../src/common/types/pokemon-gender.enum.js';
import { pokemon } from '../../../../src/database/schemas/pokemon.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';
import { insertBoxPokemonData } from './box-pokemon.data.js';

describe('Box Pokémon (e2e)', () => {
  let app: INestApplication<Server> | undefined;
  let db: Database;
  let signedIn: { userId: string; cookie: string };
  let data: Awaited<ReturnType<typeof insertBoxPokemonData>>;

  const get = (id: string) =>
    request(app!.getHttpServer())
      .get(`/box/${id}`)
      .set('Cookie', signedIn.cookie);

  const post = (path: string, body: object) =>
    request(app!.getHttpServer())
      .post(`/box/${path}`)
      .set('Cookie', signedIn.cookie)
      .send(body);

  const release = (id: string) =>
    request(app!.getHttpServer())
      .delete(`/box/${id}`)
      .set('Cookie', signedIn.cookie);

  const add: (
    ...args: Parameters<typeof data.addPokemon> extends [string, ...infer Rest]
      ? Rest
      : never
  ) => Promise<string> = (...args) => data.addPokemon(signedIn.userId, ...args);

  const find = async (id: string) => {
    const [found] = await db.select().from(pokemon).where(eq(pokemon.id, id));

    return found;
  };

  const statusesOf = (responses: { status: number }[]) =>
    responses.map(({ status }) => status).toSorted((a, b) => a - b);

  beforeAll(async () => {
    const created = await createApp();
    app = created.app;
    db = created.db;
  });

  beforeEach(async () => {
    signedIn = await signInAsNewUser(app!, db);
    data = await insertBoxPokemonData(db);
  });

  afterEach(async () => {
    await db.delete(users).where(eq(users.id, signedIn.userId));
    await data.deleteBoxPokemonData();
  });

  afterAll(async () => {
    await app?.close();
  });

  const actions = () => {
    const uuid = crypto.randomUUID();

    return [
      ['active-moves', { moveId: data.moveId('Alpha'), slot: 1 }],
      ['active-moves/order', { moveIds: [data.moveId('Alpha')] }],
      ['teach-tm', { moveId: data.moveId('Alpha') }],
      ['boost', { maxStones: 1 }],
      ['evolve', { speciesEvolutionId: data.evolutionIds.byLevel }],
      ['lock', { isLocked: true }],
    ].map(([path, body]) => ({
      path: path as string,
      body: body as object,
      uuid,
    }));
  };

  it('requires a session', async () => {
    const id = crypto.randomUUID();
    const server = app!.getHttpServer();

    await request(server).get(`/box/${id}`).expect(HttpStatus.UNAUTHORIZED);
    await request(server).delete(`/box/${id}`).expect(HttpStatus.UNAUTHORIZED);

    for (const { path, body } of actions()) {
      await request(server)
        .post(`/box/${id}/${path}`)
        .send(body)
        .expect(HttpStatus.UNAUTHORIZED);
    }
  });

  it("does not find another player's Pokémon, or an invalid id", async () => {
    const others = await data.addPokemon(data.otherUserId);

    await get(others).expect(HttpStatus.NOT_FOUND);
    await get('nope').expect(HttpStatus.NOT_FOUND);
    await release(others).expect(HttpStatus.NOT_FOUND);

    for (const { path, body } of actions()) {
      await post(`${others}/${path}`, body).expect(HttpStatus.NOT_FOUND);
    }

    expect(await find(others)).toMatchObject({ isLocked: false });
  });

  it('refuses to change a Pokémon on trade hold', async () => {
    const id = await add({ isOnTradeHold: true, level: 50 }, { Alpha: 1 });

    for (const { path, body } of actions().filter((a) => a.path !== 'lock')) {
      const response = await post(`${id}/${path}`, body);

      expect(response.status).toBe(HttpStatus.CONFLICT);
      expect(response.body.message).toContain('is on trade hold');
    }

    await release(id).expect(HttpStatus.CONFLICT);
  });

  it.each([
    ['active-moves', { slot: 5 }],
    ['active-moves/order', { moveIds: [] }],
    ['teach-tm', {}],
    ['boost', { maxStones: 0 }],
    ['boost', { maxStones: 1, targetBoost: 101 }],
    ['evolve', { speciesEvolutionId: 'nope' }],
    ['lock', { isLocked: 'yes' }],
  ])('validates the input of %s: %j', async (path, body) => {
    await post(`${await add()}/${path}`, body).expect(
      HttpStatus.UNPROCESSABLE_ENTITY,
    );
  });

  describe('GET /box/:id', () => {
    it('shows everything about the Pokémon', async () => {
      const id = await add(
        {
          isShiny: true,
          level: 36,
          experience: 36_720,
          boost: 60,
          isLocked: true,
          gender: PokemonGender.Male,
        },
        { Charlie: null, Bravo: 1, Alpha: 2 },
      );
      await data.give(signedIn.userId, data.items.boostStone, 7);
      await data.give(signedIn.userId, data.items.viewStone, 1);
      await data.give(signedIn.userId, data.items.tm('Foxtrot'), 1);
      await data.give(signedIn.userId, data.items.tm('Alpha'), 2);
      await data.give(signedIn.userId, data.items.tm('Delta'), 0);

      const { body } = await get(id).expect(HttpStatus.OK);

      expect(body).toMatchObject({
        id,
        name: 'Shiny Viewmon',
        portrait: 'viewmon-shiny.png',
        gender: 'male',
        level: 36,
        boost: 60,
        experience: { current: 720, needed: 1000 },
        species: { slug: 'viewmon', types: ['fire'] },
        pokeball: { name: 'View Ball', sprite: 'view-ball.png' },
        caughtAt: '2026-11-03T12:00:00.000Z',
        isLocked: true,
        isOnTradeHold: false,
        inParty: false,
        maxActiveMoves: 4,
        boostStones: { quantity: 7, failureChance: 41, maxBoost: 100 },
      });
      expect(body.stats.hp).toMatchObject({
        boostMultiplier: 1.6,
        shinyMultiplier: 1.25,
      });
      expect(
        body.knownMoves.map((move: Record<string, unknown>) => [
          move.name,
          move.slot,
          move.hasStab,
        ]),
      ).toEqual([
        ['Alpha', 2, true],
        ['Bravo', 1, false],
        ['Charlie', null, false],
      ]);
      expect(body.evolutionOptions).toEqual([
        {
          id: data.evolutionIds.byLevel,
          name: 'Shiny Viewchar',
          portrait: 'viewchar-shiny.png',
          minLevel: 30,
          gender: null,
          evolutionItem: null,
          isAllowed: true,
        },
        expect.objectContaining({
          name: 'Shiny Viewstone',
          gender: 'female',
          evolutionItem: { name: 'View Stone', sprite: 'view-stone.png' },
          isAllowed: false,
        }),
      ]);
      expect(body.tms).toEqual([
        expect.objectContaining({
          tmName: 'TM 800 Alpha',
          quantity: 2,
          isKnown: true,
          isLevelTooLow: false,
        }),
        expect.objectContaining({ name: 'Foxtrot', isLevelTooLow: true }),
      ]);
    });

    it('has no XP bar or failure chance at the limits', async () => {
      const id = await add({ level: 100, experience: 100_000, boost: 100 });
      const { body } = await get(id).expect(HttpStatus.OK);

      expect(body).toMatchObject({
        experience: null,
        boostStones: { quantity: 0, failureChance: null },
      });
    });
  });

  describe('active moves', () => {
    const known = { Alpha: 1, Bravo: 2, Charlie: 3, Delta: null } as const;

    it.each([
      ['Delta', 1, { Alpha: null, Bravo: 2, Charlie: 3, Delta: 1 }],
      ['Alpha', 3, { Alpha: 3, Bravo: 2, Charlie: 1, Delta: null }],
      ['Alpha', 4, { Alpha: 4, Bravo: 2, Charlie: 3, Delta: null }],
      ['Alpha', 1, known],
    ] as const)('puts %s in slot %i', async (name, slot, expected) => {
      const id = await add({}, known);

      await post(`${id}/active-moves`, {
        moveId: data.moveId(name),
        slot,
      }).expect(HttpStatus.NO_CONTENT);

      expect(await data.movesOf(id)).toEqual(expected);
    });

    it('refuses a move it does not know', async () => {
      const id = await add({}, known);

      const { body } = await post(`${id}/active-moves`, {
        moveId: data.moveId('Echo'),
        slot: 1,
      }).expect(HttpStatus.CONFLICT);

      expect(body.message).toBe("Viewmon doesn't know this move.");
    });

    it('reorders them', async () => {
      const id = await add({}, { Alpha: 1, Bravo: 2, Charlie: 4, Delta: null });

      await post(`${id}/active-moves/order`, {
        moveIds: (['Charlie', 'Alpha', 'Bravo'] as const).map(data.moveId),
      }).expect(HttpStatus.NO_CONTENT);

      expect(await data.movesOf(id)).toEqual({
        Charlie: 1,
        Alpha: 2,
        Bravo: 3,
        Delta: null,
      });
    });

    it('refuses an order that is not exactly the active moves', async () => {
      const id = await add({}, known);

      for (const names of [
        ['Alpha', 'Bravo'],
        ['Alpha', 'Bravo', 'Bravo'],
        ['Alpha', 'Bravo', 'Delta'],
        ['Alpha', 'Bravo', 'Charlie', 'Delta'],
      ] as const) {
        await post(`${id}/active-moves/order`, {
          moveIds: names.map(data.moveId),
        }).expect(HttpStatus.CONFLICT);
      }

      expect(await data.movesOf(id)).toEqual(known);
    });
  });

  describe('POST /box/:id/teach-tm', () => {
    const teach = (id: string, name: Parameters<typeof data.moveId>[0]) =>
      post(`${id}/teach-tm`, { moveId: data.moveId(name) });

    it('uses up the TM and fills the first empty slot', async () => {
      const id = await add({}, { Alpha: 1, Bravo: 3 });
      await data.give(signedIn.userId, data.items.tm('Delta'), 2);

      await teach(id, 'Delta').expect(HttpStatus.NO_CONTENT);

      expect(await data.movesOf(id)).toEqual({ Alpha: 1, Bravo: 3, Delta: 2 });
      expect(
        await data.countItem(signedIn.userId, data.items.tm('Delta')),
      ).toBe(1);
    });

    it('adds the move without a slot when they are full', async () => {
      const id = await add({}, { Alpha: 1, Bravo: 2, Charlie: 3, Delta: 4 });
      await data.give(signedIn.userId, data.items.tm('Echo'), 1);

      await teach(id, 'Echo').expect(HttpStatus.NO_CONTENT);

      expect(await data.movesOf(id)).toMatchObject({ Echo: null });
    });

    it('refuses a known move, a TM not owned and a Z-Move too soon', async () => {
      const id = await add({ level: 99 }, { Alpha: 1 });
      await data.give(signedIn.userId, data.items.tm('Alpha'), 1);
      await data.give(signedIn.userId, data.items.tm('Foxtrot'), 1);

      const knownMove = await teach(id, 'Alpha').expect(HttpStatus.CONFLICT);
      const zMove = await teach(id, 'Foxtrot').expect(HttpStatus.CONFLICT);
      await teach(id, 'Bravo').expect(HttpStatus.CONFLICT);

      expect(knownMove.body.message).toBe('Viewmon already knows Alpha.');
      expect(zMove.body.message).toBe(
        'Only level 100 Pokémon can learn TM 805 Foxtrot.',
      );
      expect(await data.movesOf(id)).toEqual({ Alpha: 1 });
    });

    it('teaches a Z-Move at level 100', async () => {
      const id = await add({ level: 100 });
      await data.give(signedIn.userId, data.items.tm('Foxtrot'), 1);

      await teach(id, 'Foxtrot').expect(HttpStatus.NO_CONTENT);
    });

    it('uses one TM when it is taught twice at once', async () => {
      const id = await add();
      await data.give(signedIn.userId, data.items.tm('Delta'), 5);

      const responses = await Promise.all([
        teach(id, 'Delta'),
        teach(id, 'Delta'),
      ]);

      expect(statusesOf(responses)).toEqual([204, 409]);
      expect(
        await data.countItem(signedIn.userId, data.items.tm('Delta')),
      ).toBe(4);
    });
  });

  describe('POST /box/:id/boost', () => {
    const stones = () => data.countItem(signedIn.userId, data.items.boostStone);

    it('uses the stones and returns the result', async () => {
      const id = await add({ boost: 5 });
      await data.give(signedIn.userId, data.items.boostStone, 20);

      const { body } = await post(`${id}/boost`, {
        maxStones: 20,
        targetBoost: 8,
      }).expect(HttpStatus.OK);

      expect(body).toEqual({
        stonesUsed: 3,
        successes: 3,
        failures: 0,
        boostBefore: 5,
        boostAfter: 8,
      });
      expect((await find(id)).boost).toBe(8);
      expect(await stones()).toBe(17);
    });

    it('never uses more stones than the player owns', async () => {
      const ids = [await add(), await add()];
      await data.give(signedIn.userId, data.items.boostStone, 10);

      const responses = await Promise.all(
        ids.map((id) => post(`${id}/boost`, { maxStones: 6 })),
      );
      const used = responses.map(({ body }) => body.stonesUsed);

      expect(used.toSorted()).toEqual([4, 6]);
      expect(await stones()).toBe(0);
    });

    it('refuses at the max boost, or without stones', async () => {
      const maxed = await add({ boost: 100 });

      const { body } = await post(`${maxed}/boost`, { maxStones: 1 }).expect(
        HttpStatus.CONFLICT,
      );
      await post(`${await add()}/boost`, { maxStones: 1 }).expect(
        HttpStatus.CONFLICT,
      );

      expect(body.message).toBe('Viewmon is already at +100.');
    });
  });

  describe('POST /box/:id/evolve', () => {
    const evolve = (id: string, speciesEvolutionId: string) =>
      post(`${id}/evolve`, { speciesEvolutionId });

    it('evolves and learns the new base moves', async () => {
      const id = await add({ level: 30 }, { Alpha: 1 });

      await evolve(id, data.evolutionIds.byLevel).expect(HttpStatus.NO_CONTENT);

      const { body } = await get(id);

      expect(body).toMatchObject({ name: 'Viewchar', evolutionOptions: [] });
      expect(await data.movesOf(id)).toEqual({ Alpha: 1, Echo: null });
    });

    it('uses up the evolution item', async () => {
      const id = await add({ gender: PokemonGender.Female });
      await data.give(signedIn.userId, data.items.viewStone, 2);

      await evolve(id, data.evolutionIds.byStone).expect(HttpStatus.NO_CONTENT);

      expect(await data.countItem(signedIn.userId, data.items.viewStone)).toBe(
        1,
      );
    });

    it('refuses when a requirement is not met', async () => {
      const id = await add({ gender: PokemonGender.Female, level: 29 });

      const level = await evolve(id, data.evolutionIds.byLevel);
      const stone = await evolve(id, data.evolutionIds.byStone);

      expect(level.body.message).toBe(
        "This Pokémon can't evolve yet. Needs level 30.",
      );
      expect(stone.body.message).toBe(
        "This Pokémon can't evolve yet. Needs a View Stone.",
      );
    });

    it('evolves once when asked twice at once', async () => {
      const id = await add({ level: 30 });

      const responses = await Promise.all([
        evolve(id, data.evolutionIds.byLevel),
        evolve(id, data.evolutionIds.byLevel),
      ]);

      expect(statusesOf(responses)).toEqual([204, 409]);
    });

    it('does not find an evolution that does not exist', async () => {
      await evolve(await add(), crypto.randomUUID()).expect(
        HttpStatus.NOT_FOUND,
      );
    });
  });

  describe('lock and release', () => {
    it('locks and unlocks', async () => {
      const id = await add();

      await post(`${id}/lock`, { isLocked: true }).expect(
        HttpStatus.NO_CONTENT,
      );
      expect((await find(id)).isLocked).toBe(true);

      const { body } = await release(id).expect(HttpStatus.CONFLICT);
      expect(body.message).toBe('Viewmon is locked. Unlock it first.');

      await post(`${id}/lock`, { isLocked: false }).expect(
        HttpStatus.NO_CONTENT,
      );
      await release(id).expect(HttpStatus.NO_CONTENT);
      expect(await find(id)).toBeUndefined();
    });

    it('closes the gap in the party, and keeps the last Pokémon', async () => {
      const [first, second] = [
        await add({ inParty: true, partyPosition: 1 }, { Alpha: 1 }),
        await add({ inParty: true, partyPosition: 2 }),
      ];

      await release(first).expect(HttpStatus.NO_CONTENT);
      expect((await find(second)).partyPosition).toBe(1);

      const { body } = await release(second).expect(HttpStatus.CONFLICT);
      expect(body.message).toBe('Your party needs at least one Pokémon.');
    });
  });
});
