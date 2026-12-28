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
  vi,
} from 'vitest';
import { PokemonGender } from '../../../../src/common/types/pokemon-gender.enum.js';
import {
  incubations,
  type NewIncubation,
} from '../../../../src/database/schemas/incubations.schema.js';
import { inventoryItems } from '../../../../src/database/schemas/inventory-items.schema.js';
import { pokemon } from '../../../../src/database/schemas/pokemon.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { EventsService } from '../../../../src/events/events.service.js';
import { MoneySpentEvent } from '../../../../src/features/economy/events/money-spent.event.js';
import { EggHatchedEvent } from '../../../../src/features/nursery/events/egg-hatched.event.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';
import { insertNurseryData } from './nursery.data.js';

const HOUR_IN_MS = 60 * 60 * 1000;
const fromNow = (ms: number) => new Date(Date.now() + ms);

const sortedStatuses = (responses: { status: number }[]) =>
  responses.map(({ status }) => status).toSorted((a, b) => a - b);

const incubating = { readyToHatchAt: fromNow(HOUR_IN_MS) };
const readyToHatch = { readyToHatchAt: fromNow(-HOUR_IN_MS) };
const readyToCatch = {
  readyToHatchAt: fromNow(-HOUR_IN_MS),
  hatchedAt: fromNow(-HOUR_IN_MS),
};
const completed = { ...readyToCatch, caughtAt: fromNow(-HOUR_IN_MS) };

describe('Nursery (e2e)', () => {
  let app: INestApplication<Server> | undefined;
  let db: Database;
  let signedIn: { userId: string; cookie: string };
  let data: Awaited<ReturnType<typeof insertNurseryData>>;

  const getNursery = async () => {
    const { body } = await request(app!.getHttpServer())
      .get('/nursery')
      .set('Cookie', signedIn.cookie)
      .expect(HttpStatus.OK);

    return body;
  };

  const post = (index: number, action: string, body: object = {}) =>
    request(app!.getHttpServer())
      .post(`/nursery/incubators/${index}/${action}`)
      .set('Cookie', signedIn.cookie)
      .send(body);

  const catchPokemon = (index: number, pokeballId = data.pokeballId) =>
    post(index, 'catch-pokemon', { pokeballId });

  const addIncubation = async (
    incubatorIndex: number,
    attributes: Pick<NewIncubation, 'readyToHatchAt'> & Partial<NewIncubation>,
  ) => {
    await db.insert(incubations).values({
      userId: signedIn.userId,
      incubatorIndex,
      speciesId: data.speciesId,
      gender: PokemonGender.Female,
      ...attributes,
    });
  };

  const findUser = async () => {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, signedIn.userId));

    return user;
  };

  const findIncubations = () =>
    db
      .select()
      .from(incubations)
      .where(eq(incubations.userId, signedIn.userId));

  const countPokemon = () =>
    db.$count(pokemon, eq(pokemon.userId, signedIn.userId));

  const ballsLeft = async () => {
    const [ball] = await db
      .select({ quantity: inventoryItems.quantity })
      .from(inventoryItems)
      .where(eq(inventoryItems.userId, signedIn.userId));

    return ball.quantity;
  };

  beforeAll(async () => {
    const created = await createApp();
    app = created.app;
    db = created.db;
  });

  beforeEach(async () => {
    signedIn = await signInAsNewUser(app!, db);
    data = await insertNurseryData(db, signedIn.userId);

    await db
      .update(users)
      .set({ purchasedIncubatorIndexes: [1, 2, 3, 4], money: 20_000 })
      .where(eq(users.id, signedIn.userId));
  });

  // The other e2e files share this database.
  afterEach(async () => {
    vi.restoreAllMocks();
    await db.delete(users).where(eq(users.id, signedIn.userId));
    await data.deleteNurseryData();
  });

  afterAll(async () => {
    await app?.close();
  });

  it.each([
    ['get', '/nursery'],
    ['post', '/nursery/incubators/1/purchase'],
    ['post', '/nursery/incubators/1/place-egg'],
    ['post', '/nursery/incubators/1/hatch-egg'],
    ['post', '/nursery/incubators/1/catch-pokemon'],
  ] as const)('requires a signed-in user to %s %s', async (method, path) => {
    await request(app!.getHttpServer())
      [method](path)
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('shows every incubator, the next price and the owned balls', async () => {
    await addIncubation(1, completed);
    await addIncubation(2, incubating);
    await addIncubation(3, readyToHatch);
    await addIncubation(4, { ...readyToCatch, isShiny: true });

    const nursery = await getNursery();

    expect(
      nursery.incubators.map(({ status }: { status: string }) => status),
    ).toEqual([
      'idle',
      'incubating',
      'ready-to-hatch',
      'ready-to-catch',
      ...Array(6).fill('not-purchased'),
    ]);
    expect(nursery.incubators[1]).toEqual({
      index: 2,
      status: 'incubating',
      startedAt: expect.any(String),
      readyToHatchAt: incubating.readyToHatchAt.toISOString(),
      pokemon: null,
    });
    expect(nursery.incubators[2].pokemon).toBeNull();
    expect(nursery.incubators[3].pokemon).toEqual({
      name: 'Shiny Eggmon',
      frontSprite: null,
      gender: 'female',
    });
    expect(nursery.nextIncubatorPrice).toBe(20_000);
    expect(nursery.pokeballs).toEqual([
      { id: data.pokeballId, name: 'Nursery Ball', sprite: null, quantity: 2 },
    ]);
  });

  it('returns 404 for an incubator that does not exist', async () => {
    await post(11, 'purchase').expect(HttpStatus.NOT_FOUND);
  });

  describe('purchase', () => {
    it('charges the price and returns the money left', async () => {
      const emit = vi.spyOn(app!.get(EventsService), 'emit');
      const { body } = await post(7, 'purchase').expect(HttpStatus.OK);

      expect(body).toEqual({ money: 0 });
      expect(emit).toHaveBeenCalledWith(
        new MoneySpentEvent(signedIn.userId, 20_000),
      );
      expect(await findUser()).toMatchObject({
        money: 0,
        purchasedIncubatorIndexes: [1, 2, 3, 4, 7],
      });
    });

    it('gives the first incubator for free', async () => {
      await db
        .update(users)
        .set({ purchasedIncubatorIndexes: [], money: 0 })
        .where(eq(users.id, signedIn.userId));

      const { body } = await post(1, 'purchase').expect(HttpStatus.OK);

      expect(body).toEqual({ money: 0 });
    });

    it('refuses an incubator the player already has', async () => {
      await post(1, 'purchase').expect(HttpStatus.CONFLICT);

      expect((await findUser()).money).toBe(20_000);
    });

    it('refuses an incubator the player cannot afford', async () => {
      await db
        .update(users)
        .set({ money: 19_999 })
        .where(eq(users.id, signedIn.userId));

      const { body } = await post(5, 'purchase').expect(HttpStatus.CONFLICT);

      expect(body.message).toBe('You need ₽ 20,000 to do this.');
      expect(await findUser()).toMatchObject({
        money: 19_999,
        purchasedIncubatorIndexes: [1, 2, 3, 4],
      });
    });

    it('charges once when the same purchase is sent twice at once', async () => {
      await db
        .update(users)
        .set({ money: 100_000 })
        .where(eq(users.id, signedIn.userId));

      const responses = await Promise.all([
        post(5, 'purchase'),
        post(5, 'purchase'),
      ]);

      expect(sortedStatuses(responses)).toEqual([200, 409]);
      expect((await findUser()).money).toBe(80_000);
    });
  });

  describe('place egg', () => {
    it('starts incubating a random egg for a day', async () => {
      await addIncubation(1, completed);
      vi.spyOn(Math, 'random').mockReturnValue(0.5);

      await post(1, 'place-egg').expect(HttpStatus.NO_CONTENT);

      const placed = (await findIncubations()).find((row) => !row.caughtAt)!;

      expect(placed).toMatchObject({
        incubatorIndex: 1,
        speciesId: data.speciesId,
        gender: 'female',
        isShiny: false,
        hatchedAt: null,
      });
      expect(
        Math.abs(
          placed.readyToHatchAt.getTime() - Date.now() - 24 * HOUR_IN_MS,
        ),
      ).toBeLessThan(60_000);
    });

    it('can place a shiny egg', async () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.009);

      await post(1, 'place-egg').expect(HttpStatus.NO_CONTENT);

      expect(await findIncubations()).toMatchObject([{ isShiny: true }]);
    });

    it.each([
      ['incubating', incubating],
      ['ready to hatch', readyToHatch],
      ['ready to catch', readyToCatch],
    ])('refuses while an egg is %s', async (_, dates) => {
      await addIncubation(1, dates);

      await post(1, 'place-egg').expect(HttpStatus.CONFLICT);

      expect(await findIncubations()).toHaveLength(1);
    });

    it('refuses an incubator that was not purchased', async () => {
      await post(5, 'place-egg').expect(HttpStatus.CONFLICT);

      expect(await findIncubations()).toHaveLength(0);
    });

    it('places one egg when sent twice at once', async () => {
      const responses = await Promise.all([
        post(1, 'place-egg'),
        post(1, 'place-egg'),
      ]);

      expect(sortedStatuses(responses)).toEqual([204, 409]);
      expect(await findIncubations()).toHaveLength(1);
    });
  });

  describe('hatch egg', () => {
    it('hatches only the egg in that incubator', async () => {
      await addIncubation(1, { ...readyToHatch, isShiny: true });
      await addIncubation(2, readyToHatch);

      const { body } = await post(1, 'hatch-egg').expect(HttpStatus.OK);

      expect(body).toEqual({ name: 'Shiny Eggmon' });
      const { incubators } = await getNursery();
      expect(incubators[0].status).toBe('ready-to-catch');
      expect(incubators[1].status).toBe('ready-to-hatch');
    });

    it.each([
      ['is still incubating', incubating],
      ['has already hatched', readyToCatch],
      ['has already been caught', completed],
    ])('refuses an egg that %s', async (_, dates) => {
      await addIncubation(1, dates);

      await post(1, 'hatch-egg').expect(HttpStatus.CONFLICT);
    });
  });

  describe('catch Pokémon', () => {
    it('adds the Pokémon to the box and spends a ball', async () => {
      const emit = vi.spyOn(app!.get(EventsService), 'emit');
      await addIncubation(1, { ...readyToCatch, isShiny: true });

      const { body } = await catchPokemon(1).expect(HttpStatus.OK);

      expect(emit).toHaveBeenCalledWith(
        new EggHatchedEvent(signedIn.userId, {
          speciesId: data.speciesId,
          level: 1,
          isShiny: true,
          isLegendary: false,
        }),
      );
      expect(body).toEqual({ name: 'Shiny Eggmon' });
      expect(await ballsLeft()).toBe(1);
      expect((await getNursery()).incubators[0].status).toBe('idle');
      expect(
        await db
          .select()
          .from(pokemon)
          .where(eq(pokemon.userId, signedIn.userId)),
      ).toMatchObject([
        {
          originalUserId: signedIn.userId,
          speciesId: data.speciesId,
          pokeballId: data.pokeballId,
          level: 1,
          gender: 'female',
          isShiny: true,
          inParty: false,
        },
      ]);
    });

    it.each([
      ['is still incubating', incubating],
      ['has not hatched', readyToHatch],
      ['has already been caught', completed],
    ])('refuses an egg that %s', async (_, dates) => {
      await addIncubation(1, dates);

      await catchPokemon(1).expect(HttpStatus.CONFLICT);

      expect(await countPokemon()).toBe(0);
      expect(await ballsLeft()).toBe(2);
    });

    it('changes nothing when the player does not have the ball', async () => {
      await addIncubation(1, readyToCatch);

      await catchPokemon(1, crypto.randomUUID()).expect(HttpStatus.CONFLICT);

      expect(await countPokemon()).toBe(0);
      expect((await getNursery()).incubators[0].status).toBe('ready-to-catch');
    });

    it('requires a ball', async () => {
      const { body } = await post(1, 'catch-pokemon', {
        pokeballId: '',
      }).expect(HttpStatus.UNPROCESSABLE_ENTITY);

      expect(body.message).toEqual({ pokeballId: ['Select a Poké Ball.'] });
    });

    it('catches one Pokémon when sent twice at once', async () => {
      await addIncubation(1, readyToCatch);

      const responses = await Promise.all([catchPokemon(1), catchPokemon(1)]);

      expect(sortedStatuses(responses)).toEqual([200, 409]);
      expect(await countPokemon()).toBe(1);
      expect(await ballsLeft()).toBe(1);
    });
  });
});
