import { HttpStatus, type INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import { randomUUID } from 'node:crypto';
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
import { PokemonType } from '../../../../src/common/types/pokemon-type.enum.js';
import { Region } from '../../../../src/common/types/region.enum.js';
import { TrainerRole } from '../../../../src/common/types/trainer-role.enum.js';
import { battles } from '../../../../src/database/schemas/battles.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';
import { insertBattleData } from '../battle/battle.data.js';
import { trainerData } from '../trainers/trainers.data.js';

describe('Gyms (e2e)', () => {
  let app: INestApplication<Server> | undefined;
  let db: Database;
  let signedIn: { userId: string; cookie: string };
  let data: Awaited<ReturnType<typeof insertBattleData>>;
  let ownTrainers: ReturnType<typeof trainerData>;

  const get = (path: string) =>
    request(app!.getHttpServer()).get(path).set('Cookie', signedIn.cookie);

  const post = (path: string, body: object = {}) =>
    request(app!.getHttpServer())
      .post(path)
      .set('Cookie', signedIn.cookie)
      .send(body);

  const challenge = (leaderId: string, pokemonIds: unknown) =>
    post(`/gyms/${leaderId}/challenge`, { pokemonIds });

  const addLeader = (name: string, levels: number[], position = 1) =>
    ownTrainers.addTrainer(name, levels, {
      trainerClass: 'Gym Leader',
      role: TrainerRole.GymLeader,
      region: Region.Alola,
      position,
      gymType: PokemonType.Rock,
      badgeName: `${name} Badge`,
    });

  const getOwnGyms = async () => {
    const { body } = await get('/gyms/regions/alola').expect(HttpStatus.OK);

    return body.gyms.filter(({ id }: { id: string }) =>
      ownTrainers.trainerIds.includes(id),
    );
  };

  const latestBattle = async () => {
    const [battle] = await db
      .select()
      .from(battles)
      .where(eq(battles.userId, signedIn.userId));

    return battle;
  };

  const winBattle = async () => {
    const { id, state } = await latestBattle();

    state.opponentSide.combatants.forEach((combatant, index) => {
      combatant.currentHp = index === state.opponentSide.activeIndex ? 1 : 0;
    });
    await db.update(battles).set({ state }).where(eq(battles.id, id));
    await post('/battle/turn', { moveSlot: 1 }).expect(HttpStatus.NO_CONTENT);
  };

  beforeAll(async () => {
    const created = await createApp();
    app = created.app;
    db = created.db;
  });

  beforeEach(async () => {
    signedIn = await signInAsNewUser(app!, db);
    data = await insertBattleData(db);
    ownTrainers = trainerData(db, data);
  });

  afterEach(async () => {
    await db.delete(users).where(eq(users.id, signedIn.userId));
    await ownTrainers.deleteTrainers();
    await data.deleteBattleData();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('refuses guests', async () => {
    const server = app!.getHttpServer();

    await request(server)
      .get('/gyms/regions/alola')
      .expect(HttpStatus.UNAUTHORIZED);
    await request(server)
      .post(`/gyms/${randomUUID()}/challenge`)
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('shows the gyms of a region with the party', async () => {
    const pokemonId = await data.addPokemon(signedIn.userId, 1, { level: 40 });
    const secondId = await addLeader('Boulder', [20, 25], 2);
    const firstId = await addLeader('Pebble', [10], 1);

    const { body } = await get('/gyms/regions/alola').expect(HttpStatus.OK);
    const gyms = await getOwnGyms();

    expect(gyms.map(({ id }: { id: string }) => id)).toEqual([
      firstId,
      secondId,
    ]);
    expect(gyms[0]).toEqual({
      id: firstId,
      name: 'Pebble',
      fullName: 'Gym Leader Pebble',
      sprite: null,
      badgeName: 'Pebble Badge',
      gymType: 'rock',
      position: 1,
      payout: 1000,
      isWon: false,
      team: [
        {
          id: expect.any(String),
          name: 'Wildmon',
          portrait: 'wildmon.png',
          level: 10,
          isShiny: false,
        },
      ],
    });
    expect(body).toMatchObject({
      region: 'alola',
      party: [{ id: pokemonId, name: 'Battlemon', level: 40 }],
      eliteFour: { championPrize: 30_000, activeRun: null },
      isBattleOngoing: false,
    });
    await get('/gyms/regions/orre').expect(HttpStatus.NOT_FOUND);
  });

  it('battles with the chosen Pokémon and hides the rest of the leader’s team', async () => {
    await data.addPokemon(signedIn.userId, 1, { level: 50 });
    const second = await data.addPokemon(signedIn.userId, 2, { level: 51 });
    const third = await data.addPokemon(signedIn.userId, 3, { level: 52 });
    const leaderId = await addLeader('Pebble', [10, 12]);

    await challenge(leaderId, [third, second]).expect(HttpStatus.NO_CONTENT);

    const { type, state } = await latestBattle();

    expect(type).toBe('gym');
    expect(
      state.playerSide.combatants.map(({ pokemonId }) => pokemonId),
    ).toEqual([third, second]);

    const { body: battle } = await get('/battle').expect(HttpStatus.OK);

    expect(battle).toMatchObject({
      trainer: { name: 'Gym Leader Pebble', shortName: 'Pebble' },
      gym: { region: 'alola', position: 1, type: 'rock', badge: null },
      eliteFourRun: null,
      opponent: { level: 10 },
      pokeballs: [],
    });
    expect(battle.opponentTeam).toEqual([
      expect.objectContaining({ level: 10, isRevealed: true, isActive: true }),
      { isRevealed: false, isActive: false },
    ]);
  });

  it('gives the badge once and pays on every win', async () => {
    const pokemonId = await data.addPokemon(signedIn.userId, 1, { level: 50 });
    const leaderId = await addLeader('Pebble', [20, 20]);

    await challenge(leaderId, [pokemonId]).expect(HttpStatus.NO_CONTENT);
    await winBattle();

    const { body: battle } = await get('/battle').expect(HttpStatus.OK);

    expect(battle.payout).toEqual({ amount: 400, fullAmount: 1000 });
    expect(battle.gym.badge).toMatchObject({
      name: 'Pebble Badge',
      earnedCount: 1,
      isNew: true,
    });
    expect((await getOwnGyms())[0].isWon).toBe(true);

    await db.delete(battles).where(eq(battles.userId, signedIn.userId));
    await challenge(leaderId, [pokemonId]).expect(HttpStatus.NO_CONTENT);
    await winBattle();

    expect((await get('/battle')).body).toMatchObject({
      payout: { amount: 400 },
      gym: { badge: { earnedCount: 1, isNew: false } },
    });
  });

  it('refuses a team that breaks the rules', async () => {
    const first = await data.addPokemon(signedIn.userId, 1);
    const second = await data.addPokemon(signedIn.userId, 2);
    const boxed = await data.addPokemon(signedIn.userId, null);
    const leaderId = await addLeader('Pebble', [10]);

    for (const invalid of [undefined, [], 'nope', [first, first]]) {
      await challenge(leaderId, invalid).expect(
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }

    const tooMany = await challenge(leaderId, [first, second]).expect(
      HttpStatus.CONFLICT,
    );

    expect(tooMany.body.message).toBe('Choose 1 to 1 Pokémon for this gym.');
    await challenge(leaderId, [boxed]).expect(HttpStatus.CONFLICT);
    await challenge(leaderId, [randomUUID()]).expect(HttpStatus.CONFLICT);
    await challenge(randomUUID(), [first]).expect(HttpStatus.NOT_FOUND);
    await challenge(await ownTrainers.addTrainer('Bob', [10]), [first]).expect(
      HttpStatus.CONFLICT,
    );
    expect(await latestBattle()).toBeUndefined();
  });
});
