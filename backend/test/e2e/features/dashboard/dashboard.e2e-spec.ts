import { HttpStatus, type INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import { and, eq, like } from 'drizzle-orm';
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
import { Area } from '../../../../src/common/types/area.enum.js';
import { BattleStatus } from '../../../../src/common/types/battle-status.enum.js';
import { BattleType } from '../../../../src/common/types/battle-type.enum.js';
import { CatchSource } from '../../../../src/common/types/catch-source.enum.js';
import { ListingStatus } from '../../../../src/common/types/listing-status.enum.js';
import { MissionKind } from '../../../../src/common/types/mission-kind.enum.js';
import { OfferStatus } from '../../../../src/common/types/offer-status.enum.js';
import { PokemonGender } from '../../../../src/common/types/pokemon-gender.enum.js';
import { PokemonType } from '../../../../src/common/types/pokemon-type.enum.js';
import { battles } from '../../../../src/database/schemas/battles.schema.js';
import { captureFeedEntries } from '../../../../src/database/schemas/capture-feed-entries.schema.js';
import {
  incubations,
  type NewIncubation,
} from '../../../../src/database/schemas/incubations.schema.js';
import { towerRuns } from '../../../../src/database/schemas/tower-runs.schema.js';
import {
  type NewTradeListing,
  tradeListings,
} from '../../../../src/database/schemas/trade-listings.schema.js';
import { tradeOffers } from '../../../../src/database/schemas/trade-offers.schema.js';
import { userMissions } from '../../../../src/database/schemas/user-missions.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { EventsService } from '../../../../src/events/events.service.js';
import { StartWildBattleService } from '../../../../src/features/battle/services/start-wild-battle.service.js';
import { EggHatchedEvent } from '../../../../src/features/nursery/events/egg-hatched.event.js';
import { PokemonCaughtEvent } from '../../../../src/features/pokemon/events/pokemon-caught.event.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';
import { insertBattleData } from '../battle/battle.data.js';

const HOUR_IN_MS = 60 * 60 * 1000;

const hoursFromNow = (hours: number) =>
  new Date(Date.now() + hours * HOUR_IN_MS);

const NOTHING_WAITS = {
  isNewPlayer: false,
  battle: null,
  eggsToHatch: 0,
  pokemonToCatch: 0,
  rewardsToClaim: 0,
  listingsWithOffers: [],
  towerFloor: null,
};

describe('Dashboard (e2e)', () => {
  let app: INestApplication<Server> | undefined;
  let db: Database;
  let signedIn: { userId: string; cookie: string };
  let data: Awaited<ReturnType<typeof insertBattleData>>;
  let mistyId: string;
  let brockId: string;

  const get = async (card: string) =>
    (
      await request(app!.getHttpServer())
        .get(`/dashboard/${card}`)
        .set('Cookie', signedIn.cookie)
        .expect(HttpStatus.OK)
    ).body;

  const startWildBattle = () =>
    db.transaction((tx) =>
      app!.get(StartWildBattleService).startWildBattle(
        tx,
        signedIn.userId,
        {
          species: data.wildmon,
          level: 10,
          gender: PokemonGender.Male,
          isShiny: true,
        },
        Area.Coast,
      ),
    );

  const changeBattle = async (type: BattleType, trainerName?: string) => {
    const isOngoing = and(
      eq(battles.userId, signedIn.userId),
      eq(battles.status, BattleStatus.Ongoing),
    );
    const [{ state }] = await db.select().from(battles).where(isOngoing);

    if (trainerName) {
      state.trainer = { id: null, name: trainerName, payout: 0 };
    }

    await db.update(battles).set({ type, state }).where(isOngoing);
  };

  const addListing = async (attributes: Partial<NewTradeListing> = {}) => {
    const userId = attributes.userId ?? signedIn.userId;
    const [{ id }] = await db
      .insert(tradeListings)
      .values({
        userId,
        pokemonId: await data.addPokemon(userId, null, { isShiny: true }),
        fee: 500,
        expiresAt: hoursFromNow(1),
        ...attributes,
      })
      .returning({ id: tradeListings.id });

    return id;
  };

  const addOffer = (
    listingId: string,
    userId: string,
    status = OfferStatus.Pending,
    createdAt = new Date(),
  ) => db.insert(tradeOffers).values({ listingId, userId, status, createdAt });

  beforeAll(async () => {
    const created = await createApp();
    app = created.app;
    db = created.db;
  });

  beforeEach(async () => {
    signedIn = await signInAsNewUser(app!, db);
    data = await insertBattleData(db);

    const others = await db
      .insert(users)
      .values(
        ['Misty', 'Brock'].map((username) => ({
          username,
          email: `${username.toLowerCase()}@dashboard.test`,
          password: 'not-a-real-hash',
        })),
      )
      .returning({ id: users.id });

    [mistyId, brockId] = others.map(({ id }) => id);

    await data.addPokemon(signedIn.userId, 1);
    await data.addPokemon(signedIn.userId, 2);
  });

  afterEach(async () => {
    await db.delete(users).where(like(users.email, '%@dashboard.test'));
    await db.delete(users).where(eq(users.id, signedIn.userId));
    await data.deleteBattleData();
  });

  afterAll(async () => {
    await app?.close();
  });

  it.each(['waiting', 'daily-missions', 'latest-captures', 'recent-trades'])(
    'requires a session to get %s',
    async (card) => {
      await request(app!.getHttpServer())
        .get(`/dashboard/${card}`)
        .expect(HttpStatus.UNAUTHORIZED);
    },
  );

  describe('GET /dashboard/waiting', () => {
    it('has nothing when nothing waits', async () => {
      expect(await get('waiting')).toEqual(NOTHING_WAITS);
    });

    it('knows a new player, until their first battle', async () => {
      await db.delete(users).where(eq(users.id, signedIn.userId));
      signedIn = await signInAsNewUser(app!, db);
      await data.addPokemon(signedIn.userId, 1);

      expect(await get('waiting')).toEqual({
        ...NOTHING_WAITS,
        isNewPlayer: true,
      });

      await startWildBattle();

      expect((await get('waiting')).isNewPlayer).toBe(false);
    });

    it('names the opponent of the battle', async () => {
      await startWildBattle();

      expect((await get('waiting')).battle).toEqual({
        type: 'wild',
        opponentName: 'Shiny Wildmon',
      });

      await changeBattle(BattleType.Gym, 'Leader Test');

      expect((await get('waiting')).battle).toEqual({
        type: 'gym',
        opponentName: 'Leader Test',
      });
    });

    it('counts eggs to hatch and Pokémon to catch', async () => {
      const add = (
        incubatorIndex: number,
        dates: Pick<NewIncubation, 'readyToHatchAt' | 'hatchedAt' | 'caughtAt'>,
      ) =>
        db.insert(incubations).values({
          userId: signedIn.userId,
          incubatorIndex,
          speciesId: data.wildmon.id,
          gender: PokemonGender.Male,
          ...dates,
        });
      const past = hoursFromNow(-1);

      await add(1, { readyToHatchAt: past });
      await add(2, { readyToHatchAt: past });
      await add(3, { readyToHatchAt: past, hatchedAt: past });
      await add(4, { readyToHatchAt: past, hatchedAt: past, caughtAt: past });
      await add(5, { readyToHatchAt: hoursFromNow(1) });

      expect(await get('waiting')).toMatchObject({
        eggsToHatch: 2,
        pokemonToCatch: 1,
      });
    });

    it('counts achievements already reached on the first visit', async () => {
      await data.addPokemon(signedIn.userId, 3, { level: 100 });

      expect((await get('waiting')).rewardsToClaim).toBe(1);
    });

    it('lists the open listings with pending offers, oldest first', async () => {
      const busy = await addListing();
      const single = await addListing({ createdAt: hoursFromNow(-2) });
      const cancelled = await addListing({ status: ListingStatus.Cancelled });
      const pastDue = await addListing({ expiresAt: hoursFromNow(-1) });
      await addListing();

      await addOffer(single, mistyId);
      await addOffer(single, brockId, OfferStatus.Declined);
      await addOffer(busy, mistyId, OfferStatus.Pending, hoursFromNow(-1));
      await addOffer(busy, brockId);
      await addOffer(cancelled, mistyId);
      await addOffer(pastDue, mistyId);

      expect((await get('waiting')).listingsWithOffers).toEqual([
        {
          id: single,
          pokemonName: 'Shiny Battlemon',
          offerCount: 1,
          latestOffererUsername: 'Misty',
        },
        {
          id: busy,
          pokemonName: 'Shiny Battlemon',
          offerCount: 2,
          latestOffererUsername: 'Brock',
        },
      ]);
    });

    it('has the Tower run, unless its battle is going on', async () => {
      await db
        .insert(towerRuns)
        .values({ userId: signedIn.userId, floor: 38, team: [] });

      expect((await get('waiting')).towerFloor).toBe(38);

      await startWildBattle();

      expect((await get('waiting')).towerFloor).toBe(38);

      await changeBattle(BattleType.BattleTower, 'Tower Trainer Avery');

      expect(await get('waiting')).toMatchObject({
        battle: { type: 'battle-tower' },
        towerFloor: null,
      });
    });
  });

  it("has today's missions, assigned on the first visit", async () => {
    const { missions, resetsAt, streak } = await get('daily-missions');

    expect(missions).toHaveLength(3);
    expect(missions[0]).toEqual({
      id: expect.any(String),
      difficulty: 'easy',
      description: expect.any(String),
      progress: 0,
      target: expect.any(Number),
      isCompleted: false,
    });
    expect(new Date(resetsAt).getTime()).toBeGreaterThan(Date.now());
    expect(streak).toBe(0);

    await db
      .update(userMissions)
      .set({ completedAt: new Date() })
      .where(
        and(
          eq(userMissions.userId, signedIn.userId),
          eq(userMissions.kind, MissionKind.Daily),
        ),
      );

    expect((await get('daily-missions')).missions[0].isCompleted).toBe(true);
  });

  describe('GET /dashboard/latest-captures', () => {
    const wildCatch = {
      types: [PokemonType.Normal],
      area: Area.Coast,
      level: 10,
      isShiny: false,
      isLegendary: false,
    };

    const listOwn = async () =>
      (await get('latest-captures')).filter(
        ({ playerUsername }: { playerUsername: string }) =>
          playerUsername === 'Misty',
      );

    it('records only notable catches and hatches', async () => {
      const speciesId = data.wildmon.id;

      await app!.get(EventsService).emit(
        new PokemonCaughtEvent(mistyId, { ...wildCatch, speciesId }),
        new PokemonCaughtEvent(mistyId, { ...wildCatch, speciesId, level: 60 }),
        new EggHatchedEvent(mistyId, {
          speciesId,
          level: 1,
          isShiny: true,
          isLegendary: false,
        }),
      );

      expect(await listOwn()).toEqual([
        {
          id: expect.any(String),
          level: 1,
          source: 'egg',
          capturedAt: expect.any(String),
          playerUsername: 'Misty',
          pokemonName: 'Shiny Wildmon',
          portrait: expect.any(String),
        },
        expect.objectContaining({
          level: 60,
          source: 'wild',
          pokemonName: 'Wildmon',
        }),
      ]);
    });

    it('lists the latest 10', async () => {
      await db.insert(captureFeedEntries).values(
        Array.from({ length: 11 }, (_, index) => ({
          userId: mistyId,
          speciesId: data.wildmon.id,
          level: index + 1,
          isShiny: true,
          source: CatchSource.Wild,
          createdAt: hoursFromNow(index + 1),
        })),
      );

      expect(
        (await listOwn()).map(({ level }: { level: number }) => level),
      ).toEqual([11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
    });
  });

  it('lists the latest 5 trades', async () => {
    for (let index = 0; index < 6; index++) {
      const listingId = await addListing({
        userId: mistyId,
        status: ListingStatus.Traded,
        tradedAt: hoursFromNow(index),
      });

      await addOffer(listingId, brockId, OfferStatus.Accepted);
    }

    const trades = await get('recent-trades');

    expect(trades).toHaveLength(5);
    expect(trades[0]).toMatchObject({
      sellerUsername: 'Misty',
      buyerUsername: 'Brock',
      pokemon: { name: 'Shiny Battlemon' },
    });
  });
});
