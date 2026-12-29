import { HttpStatus, type INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import { and, eq, inArray } from 'drizzle-orm';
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
import { Area } from '../../../../src/common/types/area.enum.js';
import { BattleStatus } from '../../../../src/common/types/battle-status.enum.js';
import { BattleType } from '../../../../src/common/types/battle-type.enum.js';
import { InventoryItemType } from '../../../../src/common/types/inventory-item-type.enum.js';
import { MissionDifficulty } from '../../../../src/common/types/mission-difficulty.enum.js';
import { MissionGoal } from '../../../../src/common/types/mission-goal.enum.js';
import { MissionKind } from '../../../../src/common/types/mission-kind.enum.js';
import { PokeballType } from '../../../../src/common/types/pokeball-type.enum.js';
import { PokemonGender } from '../../../../src/common/types/pokemon-gender.enum.js';
import { Region } from '../../../../src/common/types/region.enum.js';
import { RewardItemPool } from '../../../../src/common/types/reward-item-pool.enum.js';
import { SpecialItemCategory } from '../../../../src/common/types/special-item-category.enum.js';
import { TrainerRole } from '../../../../src/common/types/trainer-role.enum.js';
import { addDays, todayInUtc } from '../../../../src/common/utils/day.js';
import { battles } from '../../../../src/database/schemas/battles.schema.js';
import { inventoryItems } from '../../../../src/database/schemas/inventory-items.schema.js';
import { pokeballs } from '../../../../src/database/schemas/pokeballs.schema.js';
import { pokemon } from '../../../../src/database/schemas/pokemon.schema.js';
import { specialItems } from '../../../../src/database/schemas/special-items.schema.js';
import { trainerVictories } from '../../../../src/database/schemas/trainer-victories.schema.js';
import { trainers } from '../../../../src/database/schemas/trainers.schema.js';
import {
  type NewUserMission,
  userMissions,
} from '../../../../src/database/schemas/user-missions.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { StartWildBattleService } from '../../../../src/features/battle/services/start-wild-battle.service.js';
import { AdvanceMissionsService } from '../../../../src/features/missions/services/advance-missions.service.js';
import { ACHIEVEMENTS } from '../../../../src/features/missions/content/achievements.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';
import { insertBattleData } from '../battle/battle.data.js';

const BALL_SLUGS = ['poke-ball', 'great-ball', 'ultra-ball', 'cherish-ball'];

const nameOf = (slug: string) =>
  slug
    .split('-')
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ');

type MissionBody = {
  id: string;
  description: string;
  progress: number;
  isCompleted: boolean;
  isClaimed: boolean;
  overflowingItems: string[];
  reward: { money: number; items: { label: string }[] };
};

describe('Missions (e2e)', () => {
  let app: INestApplication<Server> | undefined;
  let db: Database;
  let signedIn: { userId: string; cookie: string };
  let data: Awaited<ReturnType<typeof insertBattleData>>;
  let boostStoneId: string;

  const today = todayInUtc();

  const send = (method: 'get' | 'post', path: string) =>
    request(app!.getHttpServer())[method](path).set('Cookie', signedIn.cookie);

  const getMissions = async () =>
    (await send('get', '/missions').expect(HttpStatus.OK)).body;

  const countClaimable = async () =>
    (await send('get', '/missions/claimable-count').expect(HttpStatus.OK)).body
      .count;

  const claim = (id: string, body: object = {}) =>
    send('post', `/missions/${id}/claim`).send(body);

  const reroll = (id: string) => send('post', `/missions/${id}/reroll`);

  const findAchievement = async (slug: string) => {
    const { achievementGroups } = await getMissions();
    const name = ACHIEVEMENTS.find((one) => one.slug === slug)!.name;

    return (achievementGroups as { achievements: MissionBody[] }[])
      .flatMap(({ achievements }) => achievements)
      .find(({ description }) => description === name)!;
  };

  const getUser = async () => {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, signedIn.userId));

    return user;
  };

  const setUser = (changes: Partial<typeof users.$inferInsert>) =>
    db.update(users).set(changes).where(eq(users.id, signedIn.userId));

  const addMission = async (attributes: Partial<NewUserMission> = {}) => {
    const [{ id }] = await db
      .insert(userMissions)
      .values({
        userId: signedIn.userId,
        kind: MissionKind.Daily,
        date: today,
        difficulty: MissionDifficulty.Easy,
        description: 'Win 2 wild battles',
        goal: MissionGoal.WinWildBattles,
        target: 2,
        progress: 2,
        reward: { money: 1500, items: [] },
        completedAt: new Date(),
        ...attributes,
      })
      .returning({ id: userMissions.id });

    return id;
  };

  const open = { progress: 0, completedAt: null };

  const holdBoostStones = (quantity: number) =>
    db.insert(inventoryItems).values({
      userId: signedIn.userId,
      itemType: InventoryItemType.SpecialItem,
      itemId: boostStoneId,
      quantity,
    });

  const heldBoostStones = async () => {
    const [held] = await db
      .select({ quantity: inventoryItems.quantity })
      .from(inventoryItems)
      .where(
        and(
          eq(inventoryItems.userId, signedIn.userId),
          eq(inventoryItems.itemId, boostStoneId),
        ),
      );

    return held?.quantity;
  };

  const boostStones = (quantity: number) => ({
    itemType: InventoryItemType.SpecialItem,
    slug: 'boost-stone',
    quantity,
  });

  /** The wild Pokémon has 1 HP left; `trainerId` makes it a gym battle. */
  const startBattle = async (trainerId?: string) => {
    await db.delete(pokemon).where(eq(pokemon.userId, signedIn.userId));
    await data.addPokemon(signedIn.userId, 1, { level: 50 });
    await db.transaction((tx) =>
      app!.get(StartWildBattleService).startWildBattle(
        tx,
        signedIn.userId,
        {
          species: data.wildmon,
          level: 10,
          gender: PokemonGender.Male,
          isShiny: false,
        },
        Area.Coast,
      ),
    );

    const [{ id, state }] = await db
      .select()
      .from(battles)
      .where(
        and(
          eq(battles.userId, signedIn.userId),
          eq(battles.status, BattleStatus.Ongoing),
        ),
      );

    state.opponentSide.combatants[0].currentHp = 1;
    state.opponentSide.combatants[0].moveIds = [data.tapId];

    if (trainerId) {
      state.trainer = { id: trainerId, name: 'Leader Test', payout: 0 };
    }

    await db
      .update(battles)
      .set({ state, type: trainerId ? BattleType.Gym : BattleType.Wild })
      .where(eq(battles.id, id));
  };

  const attack = () =>
    send('post', '/battle/turn')
      .send({ moveSlot: 1 })
      .expect(HttpStatus.NO_CONTENT);

  const progressOf = async (ids: string[]) => {
    const missions = await db
      .select({ id: userMissions.id, progress: userMissions.progress })
      .from(userMissions)
      .where(inArray(userMissions.id, ids));

    return ids.map((id) => missions.find((one) => one.id === id)!.progress);
  };

  beforeAll(async () => {
    const created = await createApp();
    app = created.app;
    db = created.db;
  });

  beforeEach(async () => {
    signedIn = await signInAsNewUser(app!, db);
    data = await insertBattleData(db);

    await db.delete(pokemon).where(eq(pokemon.userId, signedIn.userId));
    await db.insert(pokeballs).values(
      BALL_SLUGS.map((slug) => ({
        slug,
        name: nameOf(slug),
        description: 'A ball.',
        type: PokeballType.Standard,
        catchRateMultiplier: 1,
      })),
    );
    const inserted = await db
      .insert(specialItems)
      .values([
        {
          slug: 'boost-stone',
          name: 'Boost Stone',
          description: 'A stone.',
          category: SpecialItemCategory.BoostStone,
        },
        {
          slug: 'xp-share',
          name: 'XP Share',
          description: 'A key item.',
          category: SpecialItemCategory.KeyItem,
        },
      ])
      .returning({ id: specialItems.id });

    boostStoneId = inserted[0].id;
  });

  afterEach(async () => {
    await db.delete(users).where(eq(users.id, signedIn.userId));
    await db.delete(pokeballs).where(inArray(pokeballs.slug, BALL_SLUGS));
    await db
      .delete(specialItems)
      .where(inArray(specialItems.slug, ['boost-stone', 'xp-share']));
    await db.delete(trainers).where(eq(trainers.trainerClass, 'Mission Test'));
    await data.deleteBattleData();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('refuses guests', async () => {
    await request(app!.getHttpServer())
      .get('/missions')
      .expect(HttpStatus.UNAUTHORIZED);
  });

  describe('GET /missions', () => {
    it("gives today's dailies and every achievement, once", async () => {
      const [first, second] = await Promise.all([getMissions(), getMissions()]);

      expect(second).toEqual(first);
      expect(
        first.dailies.map(
          ({ difficulty }: { difficulty: string }) => difficulty,
        ),
      ).toEqual(['easy', 'medium', 'hard']);
      expect(
        first.achievementGroups.map(
          ({
            category,
            achievements,
          }: {
            category: string;
            achievements: unknown[];
          }) => [category, achievements.length],
        ),
      ).toEqual([
        ['catching', 5],
        ['battling', 7],
        ['collection', 4],
      ]);
      expect(first).toMatchObject({
        streakBonuses: [],
        resetsAt: `${addDays(today, 1)}T00:00:00.000Z`,
        streak: 0,
        streakBonusEvery: 7,
        isRerollUsed: false,
        maxStack: 9999,
      });
    });

    it('describes the rewards', async () => {
      expect(await findAchievement('catch-a-shiny')).toEqual({
        id: expect.any(String),
        difficulty: null,
        description: 'Catch a shiny Pokémon',
        progress: 0,
        target: 1,
        isCompleted: false,
        isClaimed: false,
        reward: {
          money: 0,
          items: [
            { label: '5 Boost Stones', sprite: null },
            { label: '1 Cherish Ball', sprite: null },
          ],
        },
        overflowingItems: [],
      });
      expect((await findAchievement('reach-boost-50')).reward.items).toEqual([
        { label: 'a random Z-Move TM', sprite: null },
      ]);
    });

    it('replaces the dailies of another day', async () => {
      const oldId = await addMission({ date: addDays(today, -1) });
      const { dailies } = await getMissions();

      expect(dailies).toHaveLength(3);
      expect(dailies.map(({ id }: MissionBody) => id)).not.toContain(oldId);
    });

    it('counts what the player already reached', async () => {
      await data.addPokemon(signedIn.userId, 1, { level: 100, boost: 50 });
      await setUser({ bestTowerFloor: 40 });

      const leaders = await db
        .insert(trainers)
        .values(
          [Region.Kanto, Region.Kanto, Region.Johto].map((region, index) => ({
            slug: `mission-leader-${index}`,
            name: 'Leader',
            trainerClass: 'Mission Test',
            role: TrainerRole.GymLeader,
            region,
            payout: 100,
          })),
        )
        .returning({ id: trainers.id });

      await db.insert(trainerVictories).values(
        leaders.map(({ id }) => ({
          userId: signedIn.userId,
          trainerId: id,
          wins: 2,
          firstWonAt: new Date(),
        })),
      );

      const progress = async (slug: string) =>
        (await findAchievement(slug)).progress;

      expect((await findAchievement('reach-level-100')).isCompleted).toBe(true);
      expect((await findAchievement('reach-boost-50')).isCompleted).toBe(true);
      expect(await progress('reach-boost-100')).toBe(50);
      expect(await progress('reach-tower-floor-100')).toBe(40);
      expect(await progress('beat-all-gyms')).toBe(3);
      expect(await progress('earn-all-badges-of-a-region')).toBe(2);
      expect(await countClaimable()).toBe(3);
    });
  });

  describe('POST /missions/:id/claim', () => {
    it('gives the money and the items', async () => {
      await setUser({ money: 100 });
      await holdBoostStones(4);

      const id = await addMission({
        reward: { money: 1500, items: [boostStones(2)] },
      });

      expect(await countClaimable()).toBe(1);

      const { body } = await claim(id).expect(HttpStatus.OK);

      expect(body).toEqual({
        money: 1600,
        reward: {
          money: 1500,
          items: [{ label: '2 Boost Stones', sprite: null }],
        },
      });
      expect(await heldBoostStones()).toBe(6);
      expect((await getUser()).money).toBe(1600);
      expect(await countClaimable()).toBe(0);
    });

    it('gives the reward once when claimed twice at once', async () => {
      const id = await addMission();
      const responses = await Promise.all([claim(id), claim(id)]);

      expect(
        responses.map(({ status }) => status).toSorted((a, b) => a - b),
      ).toEqual([HttpStatus.OK, HttpStatus.CONFLICT]);
      expect((await getUser()).money).toBe(1500);
    });

    it('asks before losing what does not fit', async () => {
      await holdBoostStones(9998);
      const { dailies } = await getMissions();

      await db
        .update(userMissions)
        .set({
          progress: 1,
          target: 1,
          completedAt: new Date(),
          reward: { money: 500, items: [boostStones(3)] },
        })
        .where(eq(userMissions.id, dailies[0].id));

      expect((await getMissions()).dailies[0].overflowingItems).toEqual([
        '2 Boost Stones',
      ]);

      const { body } = await claim(dailies[0].id).expect(HttpStatus.CONFLICT);

      expect(body.message).toBe(
        'Your inventory is too full to hold 2 Boost Stones.',
      );
      expect((await getUser()).money).toBe(0);

      await claim(dailies[0].id, { acceptOverflow: true }).expect(
        HttpStatus.OK,
      );

      expect(await heldBoostStones()).toBe(9999);
      expect((await getUser()).money).toBe(500);
    });

    it('picks a random item', async () => {
      const id = await addMission({
        reward: {
          money: 0,
          items: [{ randomPool: RewardItemPool.NormalTm, quantity: 1 }],
        },
      });

      const { body } = await claim(id).expect(HttpStatus.OK);
      const [held] = await db
        .select()
        .from(inventoryItems)
        .where(eq(inventoryItems.userId, signedIn.userId));

      expect(body.reward.items[0].label).toMatch(/^1 TM /);
      expect(held).toMatchObject({ itemType: 'tm', quantity: 1 });
    });

    it("refuses unfinished missions and other players' missions", async () => {
      const id = await addMission(open);
      const { body } = await claim(id).expect(HttpStatus.CONFLICT);

      expect(body.message).toBe(
        'Finish this mission before claiming its reward.',
      );

      const [other] = await db
        .insert(users)
        .values({
          username: 'Other',
          email: 'other@example.com',
          password: 'x',
        })
        .returning({ id: users.id });

      await db
        .update(userMissions)
        .set({ userId: other.id })
        .where(eq(userMissions.id, id));

      await claim(id).expect(HttpStatus.NOT_FOUND);
      await reroll(id).expect(HttpStatus.NOT_FOUND);
      await db.delete(users).where(eq(users.id, other.id));
    });
  });

  describe('POST /missions/:id/reroll', () => {
    it('replaces one unfinished daily a day', async () => {
      const { dailies } = await getMissions();
      const { body } = await reroll(dailies[0].id).expect(HttpStatus.OK);
      const after = await getMissions();

      expect(after.isRerollUsed).toBe(true);
      expect(after.dailies[0]).toMatchObject({
        id: dailies[0].id,
        difficulty: 'easy',
        progress: 0,
        description: body.description,
      });
      expect(body.description).not.toBe(dailies[0].description);

      await reroll(dailies[1].id).expect(HttpStatus.CONFLICT);

      await setUser({ lastRerollOn: addDays(today, -1) });
      await reroll(dailies[1].id).expect(HttpStatus.OK);
    });

    it('refuses finished and old dailies, and achievements', async () => {
      const finishedId = await addMission();
      const oldId = await addMission({ ...open, date: addDays(today, -1) });
      const { id: achievementId } = await findAchievement('beat-a-gym');

      for (const id of [finishedId, oldId, achievementId]) {
        await reroll(id).expect(HttpStatus.CONFLICT);
      }

      expect((await getUser()).lastRerollOn).toBeNull();
    });
  });

  describe('progress', () => {
    it('advances with a won wild battle, and starts today’s missions', async () => {
      await startBattle();
      await attack();

      expect((await findAchievement('win-10-battles')).progress).toBe(1);
      expect((await getMissions()).dailies).toHaveLength(3);
    });

    it('advances the goals a wild catch fits', async () => {
      await getMissions();
      await db
        .delete(userMissions)
        .where(
          and(
            eq(userMissions.userId, signedIn.userId),
            eq(userMissions.kind, MissionKind.Daily),
          ),
        );

      const ids = [
        await addMission({
          ...open,
          goal: MissionGoal.CatchPokemonOfType,
          goalParameters: { type: data.wildmon.types[0] },
          target: 3,
        }),
        await addMission({
          ...open,
          difficulty: MissionDifficulty.Medium,
          goal: MissionGoal.CatchPokemonInArea,
          goalParameters: { area: Area.Cave },
          target: 3,
        }),
        await addMission({
          ...open,
          difficulty: MissionDifficulty.Hard,
          goal: MissionGoal.CatchPokemonAtLevel,
          goalParameters: { level: 10 },
          target: 1,
        }),
      ];

      await startBattle();
      await data.addBalls(signedIn.userId, data.masterBallId, 1);
      await send('post', '/battle/throw-ball')
        .send({ pokeballId: data.masterBallId })
        .expect(HttpStatus.NO_CONTENT);

      expect(await progressOf(ids)).toEqual([1, 0, 1]);
      expect((await findAchievement('catch-10-pokemon')).progress).toBe(1);
      expect((await findAchievement('win-10-battles')).progress).toBe(1);
      expect((await findAchievement('catch-a-shiny')).progress).toBe(0);
    });

    it('does not advance when the battle is run from', async () => {
      await startBattle();
      await send('post', '/battle/forfeit').expect(HttpStatus.NO_CONTENT);

      expect((await findAchievement('win-10-battles')).progress).toBe(0);
    });

    it('counts a badge once', async () => {
      const [leader] = await db
        .insert(trainers)
        .values({
          slug: 'mission-leader',
          name: 'Leader',
          trainerClass: 'Mission Test',
          role: TrainerRole.GymLeader,
          region: Region.Kanto,
          payout: 100,
        })
        .returning({ id: trainers.id });

      await getMissions();

      for (let win = 0; win < 2; win++) {
        await startBattle(leader.id);
        await attack();
      }

      expect((await findAchievement('beat-a-gym')).isCompleted).toBe(true);
      expect((await findAchievement('beat-all-gyms')).progress).toBe(1);
      expect((await findAchievement('win-10-battles')).progress).toBe(2);
    });

    it('extends the streak once the dailies are done, with a bonus every 7 days', async () => {
      await setUser({
        missionStreak: 6,
        streakLastCompletedOn: addDays(today, -1),
      });
      await addMission(open);
      await addMission({
        difficulty: MissionDifficulty.Medium,
        ...open,
        target: 1,
      });
      await addMission({ difficulty: MissionDifficulty.Hard });

      await startBattle();
      await attack();
      expect((await getMissions()).streak).toBe(6);

      await startBattle();
      await attack();

      const { streak, streakBonuses } = await getMissions();

      expect(streak).toBe(7);
      expect(streakBonuses).toEqual([
        expect.objectContaining({
          description: '7-day streak bonus',
          isCompleted: true,
          reward: {
            money: 0,
            items: [{ label: '1 Boost Stone', sprite: null }],
          },
        }),
      ]);

      await claim(streakBonuses[0].id).expect(HttpStatus.OK);
      expect((await getMissions()).streakBonuses).toEqual([]);
    });

    it('never fails the battle when the missions fail', async () => {
      await startBattle();
      vi.spyOn(
        app!.get(AdvanceMissionsService),
        'advanceMissions',
      ).mockRejectedValue(new Error('Expected in this test.'));
      await attack();
      vi.restoreAllMocks();

      const [{ status }] = await db
        .select({ status: battles.status })
        .from(battles)
        .where(eq(battles.userId, signedIn.userId));

      expect(status).toBe(BattleStatus.Won);
    });
  });
});
