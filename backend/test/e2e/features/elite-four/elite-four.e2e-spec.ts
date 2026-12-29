import { HttpStatus, type INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import { and, desc, eq } from 'drizzle-orm';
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
import { BattleStatus } from '../../../../src/common/types/battle-status.enum.js';
import { Region } from '../../../../src/common/types/region.enum.js';
import { TrainerRole } from '../../../../src/common/types/trainer-role.enum.js';
import { battles } from '../../../../src/database/schemas/battles.schema.js';
import { eliteFourRuns } from '../../../../src/database/schemas/elite-four-runs.schema.js';
import { pokemon } from '../../../../src/database/schemas/pokemon.schema.js';
import { trainerVictories } from '../../../../src/database/schemas/trainer-victories.schema.js';
import { trainers } from '../../../../src/database/schemas/trainers.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';
import { insertBattleData } from '../battle/battle.data.js';
import { trainerData } from '../trainers/trainers.data.js';

const region = Region.Paldea;

describe('Elite Four (e2e)', () => {
  let app: INestApplication<Server> | undefined;
  let db: Database;
  let signedIn: { userId: string; cookie: string };
  let data: Awaited<ReturnType<typeof insertBattleData>>;
  let ownTrainers: ReturnType<typeof trainerData>;
  let leaderId: string;

  const send = (method: 'get' | 'post' | 'delete', path: string) =>
    request(app!.getHttpServer())[method](path).set('Cookie', signedIn.cookie);

  const startRun = (of: string = region) =>
    send('post', '/elite-four/run').send({ region: of });

  const continueRun = () => send('post', '/elite-four/run/continue');

  const quitRun = () => send('delete', '/elite-four/run');

  const getRegion = async (of: string = region) =>
    (await send('get', `/elite-four/regions/${of}`).expect(HttpStatus.OK)).body;

  const getBattle = async () =>
    (await send('get', '/battle').expect(HttpStatus.OK)).body;

  const earnBadge = () =>
    db.insert(trainerVictories).values({
      userId: signedIn.userId,
      trainerId: leaderId,
      wins: 1,
      firstWonAt: new Date(),
    });

  const listRuns = () =>
    db
      .select()
      .from(eliteFourRuns)
      .where(eq(eliteFourRuns.userId, signedIn.userId))
      .orderBy(desc(eliteFourRuns.createdAt));

  const getMoney = async () => {
    const [user] = await db
      .select({ money: users.money })
      .from(users)
      .where(eq(users.id, signedIn.userId));

    return user.money;
  };

  const winBattle = async () => {
    const [{ id, state }] = await db
      .select()
      .from(battles)
      .where(
        and(
          eq(battles.userId, signedIn.userId),
          eq(battles.status, BattleStatus.Ongoing),
        ),
      );

    state.opponentSide.combatants.forEach((combatant, index) => {
      combatant.currentHp = index === state.opponentSide.activeIndex ? 1 : 0;
    });
    await db.update(battles).set({ state }).where(eq(battles.id, id));
    await send('post', '/battle/turn')
      .send({ moveSlot: 1 })
      .expect(HttpStatus.NO_CONTENT);
  };

  const winRun = async () => {
    await startRun().expect(HttpStatus.NO_CONTENT);
    await winBattle();

    for (let stage = 2; stage <= 5; stage++) {
      await continueRun().expect(HttpStatus.NO_CONTENT);
      await winBattle();
    }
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

    await data.addPokemon(signedIn.userId, 1, { level: 90 });
    leaderId = await ownTrainers.addTrainer('Leader', [10], {
      role: TrainerRole.GymLeader,
      region,
      position: 1,
    });

    for (const [index, name] of ['Ann', 'Ben', 'Cal', 'Dee'].entries()) {
      await ownTrainers.addTrainer(name, [10, 10], {
        trainerClass: 'Elite Four',
        role: TrainerRole.EliteFour,
        region,
        position: index + 1,
        payout: 0,
      });
    }

    await ownTrainers.addTrainer('Eve', [10, 10], {
      trainerClass: 'Champion',
      role: TrainerRole.Champion,
      region,
      position: 1,
      payout: 0,
    });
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
      .get(`/elite-four/regions/${region}`)
      .expect(HttpStatus.UNAUTHORIZED);
    await request(server)
      .post('/elite-four/run')
      .expect(HttpStatus.UNAUTHORIZED);
    await request(server)
      .delete('/elite-four/run')
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('shows the members of a region in order, with the Champion last', async () => {
    const body = await getRegion();

    expect(body).toEqual({
      region,
      members: expect.any(Array),
      isChampionBeaten: false,
      championPrize: 30_000,
      activeRun: null,
    });
    expect(body.members.map(({ name }: { name: string }) => name)).toEqual([
      'Ann',
      'Ben',
      'Cal',
      'Dee',
      'Eve',
    ]);
    expect(body.members[4]).toEqual({
      id: expect.any(String),
      name: 'Eve',
      fullName: 'Champion Eve',
      sprite: null,
      role: 'champion',
    });
    await send('get', '/elite-four/regions/orre').expect(HttpStatus.NOT_FOUND);
  });

  it('needs every badge of the region', async () => {
    const { body } = await startRun().expect(HttpStatus.CONFLICT);

    expect(body.message).toBe(
      'Earn all Paldea badges to challenge its Elite Four.',
    );
    await startRun('orre').expect(HttpStatus.UNPROCESSABLE_ENTITY);
    expect(await listRuns()).toEqual([]);
  });

  it('starts no run with an empty party', async () => {
    await earnBadge();
    await db.delete(pokemon).where(eq(pokemon.userId, signedIn.userId));
    await startRun().expect(HttpStatus.CONFLICT);
    expect(await listRuns()).toEqual([]);
  });

  it('battles the first member, with a hidden team', async () => {
    await earnBadge();
    await startRun().expect(HttpStatus.NO_CONTENT);

    const battle = await getBattle();

    expect(battle).toMatchObject({
      type: 'elite-four',
      trainer: { name: 'Elite Four Ann', shortName: 'Ann' },
      gym: null,
      eliteFourRun: {
        region,
        status: 'active',
        battleNumber: 1,
        championPrize: 0,
      },
    });
    expect(battle.eliteFourRun.steps).toEqual(
      ['Ann', 'Ben', 'Cal', 'Dee', 'Eve'].map((name, index) => ({
        name,
        isBeaten: false,
        isCurrent: index === 0,
      })),
    );
    expect(battle.opponentTeam[1]).toEqual({
      isRevealed: false,
      isActive: false,
    });

    await continueRun().expect(HttpStatus.CONFLICT);
    await quitRun().expect(HttpStatus.CONFLICT);
    expect((await startRun().expect(HttpStatus.CONFLICT)).body.message).toBe(
      "You're already in the middle of the Paldea Elite Four. Finish or quit that run first.",
    );
  });

  it('moves on to the next member after a win', async () => {
    await earnBadge();
    await startRun();
    await winBattle();

    expect(await getBattle()).toMatchObject({
      status: 'won',
      payout: null,
      eliteFourRun: {
        status: 'active',
        battleNumber: 1,
        steps: [{ isBeaten: true }, { isCurrent: true }, {}, {}, {}],
      },
    });

    expect((await getRegion()).activeRun).toEqual({ region, stage: 2 });
    expect(await getRegion(Region.Alola)).toMatchObject({
      region: Region.Alola,
      activeRun: { region, stage: 2 },
    });

    await continueRun().expect(HttpStatus.NO_CONTENT);
    expect(await getBattle()).toMatchObject({
      status: 'ongoing',
      trainer: { shortName: 'Ben' },
      eliteFourRun: { battleNumber: 2 },
    });
  });

  it('ends the run after a forfeit, and lets the player quit between battles', async () => {
    await earnBadge();
    await startRun();
    await send('post', '/battle/forfeit').expect(HttpStatus.NO_CONTENT);

    expect(await listRuns()).toMatchObject([{ status: 'lost', stage: 1 }]);
    await continueRun().expect(HttpStatus.CONFLICT);
    await quitRun().expect(HttpStatus.CONFLICT);

    await startRun().expect(HttpStatus.NO_CONTENT);
    await winBattle();
    await quitRun().expect(HttpStatus.NO_CONTENT);

    expect((await listRuns())[0]).toMatchObject({ status: 'quit', stage: 2 });
    await continueRun().expect(HttpStatus.CONFLICT);
  });

  it('crowns the Champion, and pays the prize only once', async () => {
    const moneyBefore = await getMoney();

    await earnBadge();
    await winRun();

    const battle = await getBattle();

    expect(battle.eliteFourRun).toMatchObject({
      status: 'won',
      battleNumber: 5,
      championPrize: 30_000,
    });
    expect(battle.log[0].entries).toContainEqual({
      kind: 'result',
      text: "You're the Paldea Champion! You got ₽ 30,000.",
      moveName: null,
    });
    expect(await getMoney()).toBe(moneyBefore + 30_000);

    await winRun();

    expect((await getBattle()).eliteFourRun).toMatchObject({
      status: 'won',
      championPrize: 0,
    });
    expect(await getMoney()).toBe(moneyBefore + 30_000);

    expect(await getRegion()).toMatchObject({
      isChampionBeaten: true,
      activeRun: null,
    });

    const [champion] = await db
      .select({ wins: trainerVictories.wins })
      .from(trainerVictories)
      .innerJoin(trainers, eq(trainers.id, trainerVictories.trainerId))
      .where(
        and(
          eq(trainerVictories.userId, signedIn.userId),
          eq(trainers.role, TrainerRole.Champion),
        ),
      );

    expect(champion.wins).toBe(2);
  });
});
