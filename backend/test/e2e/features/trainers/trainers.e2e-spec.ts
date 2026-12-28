import { HttpStatus, type INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import { randomUUID } from 'node:crypto';
import { eq, inArray } from 'drizzle-orm';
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
import type { BattleState } from '../../../../src/common/schemas/battle-state.schema.js';
import { PokemonGender } from '../../../../src/common/types/pokemon-gender.enum.js';
import { TrainerCategory } from '../../../../src/common/types/trainer-category.enum.js';
import { TrainerRole } from '../../../../src/common/types/trainer-role.enum.js';
import { battles } from '../../../../src/database/schemas/battles.schema.js';
import { trainerPokemonMoves } from '../../../../src/database/schemas/trainer-pokemon-moves.schema.js';
import {
  type NewTrainerPokemon,
  trainerPokemon,
} from '../../../../src/database/schemas/trainer-pokemon.schema.js';
import { trainerVictories } from '../../../../src/database/schemas/trainer-victories.schema.js';
import {
  type NewTrainer,
  trainers,
} from '../../../../src/database/schemas/trainers.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';
import { insertBattleData } from '../battle/battle.data.js';

describe('Trainers (e2e)', () => {
  let app: INestApplication<Server> | undefined;
  let db: Database;
  let signedIn: { userId: string; cookie: string };
  let data: Awaited<ReturnType<typeof insertBattleData>>;
  let trainerIds: string[];

  const get = (path: string) =>
    request(app!.getHttpServer()).get(path).set('Cookie', signedIn.cookie);

  const post = (path: string, body: object = {}) =>
    request(app!.getHttpServer())
      .post(path)
      .set('Cookie', signedIn.cookie)
      .send(body);

  const challenge = (trainerId: string) =>
    post(`/trainers/${trainerId}/challenge`);

  const addTrainer = async (
    name: string,
    levels: number[],
    attributes: Partial<NewTrainer> = {},
    member: Partial<NewTrainerPokemon> = {},
  ) => {
    const [{ id }] = await db
      .insert(trainers)
      .values({
        slug: `e2e-${name.toLowerCase()}`,
        name,
        trainerClass: 'Hiker',
        role: TrainerRole.Trainer,
        category: TrainerCategory.Outdoors,
        payout: 1000,
        ...attributes,
      })
      .returning({ id: trainers.id });

    trainerIds.push(id);

    if (levels.length === 0) return id;

    const team = await db
      .insert(trainerPokemon)
      .values(
        levels.map((level, index) => ({
          trainerId: id,
          speciesId: data.wildmon.id,
          level,
          gender: PokemonGender.Male,
          position: index + 1,
          ...member,
        })),
      )
      .returning({ id: trainerPokemon.id });

    await db.insert(trainerPokemonMoves).values(
      team.flatMap(({ id: trainerPokemonId }) => [
        { trainerPokemonId, moveId: data.waveIds[4], slot: 1 },
        { trainerPokemonId, moveId: data.tapId, slot: 2 },
      ]),
    );

    return id;
  };

  const listOwnTrainers = async () => {
    const { body } = await get('/trainers').expect(HttpStatus.OK);

    return body.trainers.filter(({ id }: { id: string }) =>
      trainerIds.includes(id),
    );
  };

  const latestBattle = async () => {
    const [battle] = await db
      .select()
      .from(battles)
      .where(eq(battles.userId, signedIn.userId));

    return battle;
  };

  const changeState = async (change: (state: BattleState) => void) => {
    const { id, state } = await latestBattle();

    change(state);
    await db.update(battles).set({ state }).where(eq(battles.id, id));
  };

  const winBattle = async () => {
    await changeState(({ opponentSide }) => {
      opponentSide.combatants.forEach((combatant, index) => {
        combatant.currentHp = index === opponentSide.activeIndex ? 1 : 0;
      });
    });
    await post('/battle/turn', { moveSlot: 1 }).expect(HttpStatus.NO_CONTENT);
  };

  const listVictories = () =>
    db
      .select()
      .from(trainerVictories)
      .where(eq(trainerVictories.userId, signedIn.userId));

  const getMoney = async () => {
    const [user] = await db
      .select({ money: users.money })
      .from(users)
      .where(eq(users.id, signedIn.userId));

    return user.money;
  };

  beforeAll(async () => {
    const created = await createApp();
    app = created.app;
    db = created.db;
  });

  beforeEach(async () => {
    trainerIds = [];
    signedIn = await signInAsNewUser(app!, db);
    data = await insertBattleData(db);
  });

  afterEach(async () => {
    await db.delete(users).where(eq(users.id, signedIn.userId));
    await db.delete(trainers).where(inArray(trainers.id, trainerIds));
    await data.deleteBattleData();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('refuses guests', async () => {
    const server = app!.getHttpServer();

    await request(server).get('/trainers').expect(HttpStatus.UNAUTHORIZED);
    await request(server)
      .post(`/trainers/${randomUUID()}/challenge`)
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('lists the trainers from the weakest to the strongest', async () => {
    await data.addPokemon(signedIn.userId, 1, { level: 40 });
    await addTrainer('Zed', [20, 25]);
    await addTrainer('Abe', [20, 25]);
    await addTrainer('Low', [5], {}, { isShiny: true });
    await addTrainer('Empty', []);
    await addTrainer('Brock', [1], { role: TrainerRole.GymLeader });

    const listed = await listOwnTrainers();

    expect(listed.map(({ name }: { name: string }) => name)).toEqual([
      'Hiker Low',
      'Hiker Abe',
      'Hiker Zed',
    ]);
    expect(listed[0]).toMatchObject({
      hasShiny: true,
      levelRange: '5',
      team: [{ name: 'Shiny Wildmon' }],
    });
    expect(listed[1]).toEqual({
      id: expect.any(String),
      slug: 'e2e-abe',
      name: 'Hiker Abe',
      sprite: null,
      category: 'outdoors',
      levelRange: '20–25',
      types: ['normal', 'flying'],
      hasShiny: false,
      payout: 1000,
      estimatedPayout: 562,
      team: [20, 25].map((level) => ({
        id: expect.any(String),
        name: 'Wildmon',
        portrait: 'wildmon.png',
        level,
        types: ['normal', 'flying'],
        isShiny: false,
      })),
    });
  });

  it('starts a battle against the whole team', async () => {
    await data.addPokemon(signedIn.userId, 1, { level: 50 });

    const trainerId = await addTrainer('Bob', [20, 25], {}, { boost: 5 });

    await challenge(trainerId).expect(HttpStatus.NO_CONTENT);

    const { type, state } = await latestBattle();

    expect(type).toBe('trainer');
    expect(state.trainer).toEqual({
      id: trainerId,
      name: 'Hiker Bob',
      payout: 1000,
    });
    expect(state.opponentSide.combatants).toMatchObject([
      {
        level: 20,
        boost: 5,
        moveIds: [data.waveIds[4], data.tapId],
        hasEnteredField: true,
      },
      { level: 25, boost: 5, hasEnteredField: false },
    ]);

    const { body: battle } = await get('/battle').expect(HttpStatus.OK);

    expect(battle).toMatchObject({
      type: 'trainer',
      area: null,
      trainer: { name: 'Hiker Bob' },
      opponent: { level: 20 },
      opponentTeam: [
        { level: 20, isActive: true },
        { level: 25, isActive: false },
      ],
      pokeballs: [],
      payout: null,
    });
    expect(
      battle.log[0].entries.map(({ text }: { text: string }) => text),
    ).toEqual([
      'Hiker Bob wants to battle!',
      'Hiker Bob sent out Wildmon!',
      'Go! Battlemon!',
    ]);
    expect((await get('/trainers')).body.isBattleOngoing).toBe(true);

    await post('/battle/throw-ball', { pokeballId: data.ballId }).expect(
      HttpStatus.CONFLICT,
    );
    await challenge(trainerId).expect(HttpStatus.CONFLICT);
  });

  it('pays the player and counts the victory', async () => {
    await data.addPokemon(signedIn.userId, 1, { level: 50 });

    const trainerId = await addTrainer('Bob', [20, 20]);
    const moneyBefore = await getMoney();

    await challenge(trainerId).expect(HttpStatus.NO_CONTENT);
    await winBattle();

    const { body: battle } = await get('/battle').expect(HttpStatus.OK);

    expect(battle.status).toBe('won');
    expect(battle.payout).toEqual({ amount: 400, fullAmount: 1000 });
    expect(battle.log[0].entries).toContainEqual({
      kind: 'result',
      text: 'You got ₽ 400 for winning!',
      moveName: null,
    });
    expect(battle.experienceGains[0].earnedExperience).toBeGreaterThan(0);
    expect(await getMoney()).toBe(moneyBefore + 400);

    const [firstVictory] = await listVictories();

    expect(firstVictory).toMatchObject({ trainerId, wins: 1 });

    await db.delete(battles).where(eq(battles.userId, signedIn.userId));
    await challenge(trainerId).expect(HttpStatus.NO_CONTENT);
    await winBattle();

    expect(await listVictories()).toMatchObject([
      { wins: 2, firstWonAt: firstVictory.firstWonAt },
    ]);
  });

  it('pays nothing when the player forfeits', async () => {
    await data.addPokemon(signedIn.userId, 1, { level: 50 });

    const moneyBefore = await getMoney();

    await challenge(await addTrainer('Bob', [20])).expect(
      HttpStatus.NO_CONTENT,
    );
    await post('/battle/forfeit').expect(HttpStatus.NO_CONTENT);

    expect((await get('/battle')).body.payout).toBeNull();
    expect(await getMoney()).toBe(moneyBefore);
    expect(await listVictories()).toEqual([]);
  });

  it('refuses gym leaders, unknown trainers and an empty party', async () => {
    const leaderId = await addTrainer('Brock', [10], {
      role: TrainerRole.GymLeader,
    });

    await challenge(await addTrainer('Bob', [20])).expect(HttpStatus.CONFLICT);
    await data.addPokemon(signedIn.userId, 1);

    const { body } = await challenge(leaderId).expect(HttpStatus.CONFLICT);

    expect(body.message).toContain('challenged from the Gyms page');
    await challenge(randomUUID()).expect(HttpStatus.NOT_FOUND);
    await challenge('nope').expect(HttpStatus.NOT_FOUND);
    expect(await latestBattle()).toBeUndefined();
  });
});
