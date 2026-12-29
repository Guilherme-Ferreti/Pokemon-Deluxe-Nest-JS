import { HttpStatus, type INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import { asc, eq } from 'drizzle-orm';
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
import type { BattleState } from '../../../../src/common/schemas/battle-state.schema.js';
import { Ailment } from '../../../../src/common/types/ailment.enum.js';
import { Area } from '../../../../src/common/types/area.enum.js';
import { BattleLogKind } from '../../../../src/common/types/battle-log-kind.enum.js';
import { BattleStatus } from '../../../../src/common/types/battle-status.enum.js';
import { BattleType } from '../../../../src/common/types/battle-type.enum.js';
import { PokemonGender } from '../../../../src/common/types/pokemon-gender.enum.js';
import { random } from '../../../../src/common/utils/random.js';
import { inventoryItems } from '../../../../src/database/schemas/inventory-items.schema.js';
import { pokemon } from '../../../../src/database/schemas/pokemon.schema.js';
import { battles } from '../../../../src/database/schemas/battles.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { DeleteEndedBattlesService } from '../../../../src/features/battle/services/delete-ended-battles.service.js';
import { StartWildBattleService } from '../../../../src/features/battle/services/start-wild-battle.service.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';
import { insertBattleData } from './battle.data.js';

describe('Battle (e2e)', () => {
  let app: INestApplication<Server> | undefined;
  let db: Database;
  let signedIn: { userId: string; cookie: string };
  let data: Awaited<ReturnType<typeof insertBattleData>>;

  const send = (path: string, body?: object) =>
    request(app!.getHttpServer())
      .post(`/battle${path}`)
      .set('Cookie', signedIn.cookie)
      .send(body);

  const startBattle = (level = 50) =>
    db.transaction((tx) =>
      app!.get(StartWildBattleService).startWildBattle(
        tx,
        signedIn.userId,
        {
          species: data.wildmon,
          level,
          gender: PokemonGender.Male,
          isShiny: false,
        },
        Area.Coast,
      ),
    );

  const listBattles = () =>
    db
      .select()
      .from(battles)
      .where(eq(battles.userId, signedIn.userId))
      .orderBy(asc(battles.createdAt));

  const latestBattle = async () => (await listBattles()).at(-1)!;

  const changeState = async (change: (state: BattleState) => void) => {
    const { id, state } = await latestBattle();

    change(state);
    await db.update(battles).set({ state }).where(eq(battles.id, id));
  };

  const startBattleAwaitingSendOut = async () => {
    await data.addPokemon(signedIn.userId, 1, { level: 50 });
    await data.addPokemon(signedIn.userId, 2, { level: 50 });
    await startBattle();
    await changeState((state) => {
      state.turn = 2;
      state.playerSide.combatants[0].currentHp = 0;
      state.isAwaitingSendOut = true;
    });
  };

  const findPokemon = async (id: string) => {
    const [found] = await db.select().from(pokemon).where(eq(pokemon.id, id));

    return found;
  };

  const countBalls = async (itemId: string) => {
    const [owned] = await db
      .select({ quantity: inventoryItems.quantity })
      .from(inventoryItems)
      .where(eq(inventoryItems.itemId, itemId));

    return owned?.quantity;
  };

  const weakenOpponent = () =>
    changeState((state) => {
      state.opponentSide.combatants[0].currentHp = 1;
    });

  beforeAll(async () => {
    const created = await createApp();
    app = created.app;
    db = created.db;
  });

  beforeEach(async () => {
    signedIn = await signInAsNewUser(app!, db);
    data = await insertBattleData(db);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await db.delete(users).where(eq(users.id, signedIn.userId));
    await data.deleteBattleData();
  });

  afterAll(async () => {
    await app?.close();
  });

  it.each(['/turn', '/switch', '/send-out', '/throw-ball', '/forfeit'])(
    'refuses guests on %s',
    async (path) => {
      await request(app!.getHttpServer())
        .post(`/battle${path}`)
        .expect(HttpStatus.UNAUTHORIZED);
    },
  );

  describe('viewing the battle', () => {
    const getBattle = () =>
      request(app!.getHttpServer())
        .get('/battle')
        .set('Cookie', signedIn.cookie);

    it('refuses guests', async () => {
      await request(app!.getHttpServer())
        .get('/battle')
        .expect(HttpStatus.UNAUTHORIZED);
    });

    it('shows both sides, the moves of each Pokémon and the log', async () => {
      await data.addPokemon(signedIn.userId, 1, {
        level: 50,
        boost: 20,
        isShiny: true,
      });
      await data.addPokemon(signedIn.userId, 2, { level: 10 });
      await startBattle(34);
      await changeState((state) => {
        state.turn = 2;
        state.playerSide.combatants[0].ailment = Ailment.Burn;
        state.playerSide.combatants[1].currentHp = 0;
        state.log.push({
          turn: 1,
          kind: BattleLogKind.Move,
          text: 'Shiny Battlemon used Battle Tap!',
          moveName: 'Battle Tap',
        });
      });

      const { body } = await getBattle().expect(HttpStatus.OK);

      expect(body).toMatchObject({
        status: 'ongoing',
        turn: 2,
        isAwaitingSendOut: false,
        experienceGains: [],
        caughtPokemon: null,
        pokeballs: [],
      });
      expect(body.team).toMatchObject([
        {
          name: 'Shiny Battlemon',
          level: 50,
          ailment: 'burn',
          isActive: true,
          isFainted: false,
          statMultipliers: { hp: 1.5, attack: 1.5, damageTaken: 0.625 },
        },
        { name: 'Battlemon', currentHp: 0, isActive: false, isFainted: true },
      ]);
      expect(body.team[0].moves).toEqual([
        {
          id: data.tapId,
          slot: 1,
          name: 'Battle Tap',
          type: 'normal',
          power: 40,
          isZMove: false,
          isDynamaxMove: false,
        },
      ]);
      expect(body.opponent).toMatchObject({
        name: 'Wildmon',
        level: 34,
        sprite: 'wildmon-front.png',
      });
      expect(body.log).toEqual([
        {
          turn: 1,
          isEnd: false,
          entries: [
            {
              kind: 'move',
              text: 'Shiny Battlemon used Battle Tap!',
              moveName: 'Battle Tap',
            },
          ],
        },
        {
          turn: 0,
          isEnd: false,
          entries: [
            { kind: 'info', text: 'A wild Wildmon appeared!', moveName: null },
            { kind: 'event', text: 'Go! Shiny Battlemon!', moveName: null },
          ],
        },
      ]);
    });

    it('lists the owned balls, the boosted ones first', async () => {
      await data.addPokemon(signedIn.userId, 1, { level: 50 });
      await data.addBalls(signedIn.userId, data.ballId, 3);
      await data.addBalls(signedIn.userId, data.quickBallId, 2);
      await startBattle();

      const listBalls = async () => (await getBattle()).body.pokeballs;

      expect(await listBalls()).toMatchObject([
        { name: 'Quick Ball', quantity: 2, multiplier: 5, isBoosted: true },
        { name: 'Battle Ball', quantity: 3, multiplier: 1, isBoosted: false },
      ]);

      await changeState((state) => {
        state.turn = 2;
      });

      expect(await listBalls()).toMatchObject([
        { name: 'Battle Ball', multiplier: 1, isBoosted: false },
        { name: 'Quick Ball', multiplier: 1, isBoosted: false },
      ]);
    });

    it('shows the XP of a battle that has just ended', async () => {
      await data.addPokemon(signedIn.userId, 1, { level: 50 });
      await data.addPokemon(signedIn.userId, 2, { level: 50 });
      await startBattle();
      await weakenOpponent();
      await send('/turn', { moveSlot: 1 }).expect(HttpStatus.NO_CONTENT);

      const { body } = await getBattle().expect(HttpStatus.OK);

      expect(body).toMatchObject({
        status: 'won',
        turn: 1,
        opponent: { currentHp: 0, isFainted: true },
        pokeballs: [],
      });
      expect(body.log[0]).toMatchObject({ turn: 2, isEnd: true });
      expect(body.experienceGains).toHaveLength(1);
      expect(body.experienceGains[0]).toMatchObject({
        name: 'Battlemon',
        portrait: 'battlemon.png',
        levelBefore: 50,
        isAtMaxLevel: false,
        isFromExperienceShare: false,
      });
    });

    it('shows the Pokémon that was caught', async () => {
      await data.addPokemon(signedIn.userId, 1, { level: 50 });
      await data.addBalls(signedIn.userId, data.masterBallId, 1);
      await startBattle();
      await send('/throw-ball', { pokeballId: data.masterBallId });

      const { body } = await getBattle().expect(HttpStatus.OK);
      const { state } = await latestBattle();

      expect(body).toMatchObject({
        status: 'caught',
        caughtPokemon: {
          id: state.caughtPokemonId,
          inParty: true,
          pokeballName: 'Master Ball',
        },
      });
    });

    it('is not found without a battle or once the end screen expires', async () => {
      await getBattle().expect(HttpStatus.NOT_FOUND);

      await data.addPokemon(signedIn.userId, 1, { level: 50 });
      await startBattle();
      await send('/forfeit').expect(HttpStatus.NO_CONTENT);
      await getBattle().expect(HttpStatus.OK);

      const { id } = await latestBattle();

      await db
        .update(battles)
        .set({ updatedAt: new Date(Date.now() - 11 * 60_000) })
        .where(eq(battles.id, id));

      await getBattle().expect(HttpStatus.NOT_FOUND);
    });
  });

  describe('starting a wild battle', () => {
    it('puts the party, in order, against the wild Pokémon', async () => {
      const secondId = await data.addPokemon(signedIn.userId, 2, { level: 30 });
      const firstId = await data.addPokemon(signedIn.userId, 1, {
        level: 50,
        boost: 20,
        isShiny: true,
      });
      await data.addPokemon(signedIn.userId, null);

      await startBattle(12);

      const { type, status, state } = await latestBattle();
      const { playerSide, opponentSide } = state;

      expect({ type, status }).toEqual({
        type: BattleType.Wild,
        status: BattleStatus.Ongoing,
      });
      expect(state).toMatchObject({
        turn: 1,
        area: Area.Coast,
        isAwaitingSendOut: false,
      });
      expect(state.log.map(({ turn, text }) => [turn, text])).toEqual([
        [0, 'A wild Wildmon appeared!'],
        [0, 'Go! Shiny Battlemon!'],
      ]);
      expect(playerSide).toMatchObject({
        activeIndex: 0,
        combatants: [
          {
            pokemonId: firstId,
            speciesId: data.battlemon.id,
            types: data.battlemon.types,
            level: 50,
            boost: 20,
            isShiny: true,
            moveIds: [data.tapId],
            maxHp: 327,
            currentHp: 327,
            hasEnteredField: true,
          },
          { pokemonId: secondId, hasEnteredField: false },
        ],
      });
      expect(opponentSide.combatants).toHaveLength(1);
      expect(opponentSide.combatants[0]).toMatchObject({
        pokemonId: null,
        speciesId: data.wildmon.id,
        level: 12,
        boost: 0,
        gender: PokemonGender.Male,
        moveIds: data.waveIds.slice(0, 4),
        hasEnteredField: true,
      });
    });

    it('refuses a second battle until the first one ends', async () => {
      await data.addPokemon(signedIn.userId, 1);
      await startBattle();

      await expect(startBattle()).rejects.toThrow(
        'You are already in a battle.',
      );

      await send('/forfeit').expect(HttpStatus.NO_CONTENT);
      await startBattle();

      expect(await listBattles()).toHaveLength(2);
    });

    it('starts only one of two battles started at the same time', async () => {
      await data.addPokemon(signedIn.userId, 1);

      const results = await Promise.allSettled([startBattle(), startBattle()]);

      expect(results.map(({ status }) => status).toSorted()).toEqual([
        'fulfilled',
        'rejected',
      ]);
      expect(await listBattles()).toHaveLength(1);
    });

    it('refuses an empty party', async () => {
      await data.addPokemon(signedIn.userId, null);

      await expect(startBattle()).rejects.toThrow(
        'Your party has no Pokémon to battle with.',
      );
      expect(await listBattles()).toHaveLength(0);
    });
  });

  describe('taking a turn', () => {
    it('plays the chosen move and saves the turn', async () => {
      await data.addPokemon(signedIn.userId, 1, { level: 50 });
      await startBattle();

      await send('/turn', { moveSlot: 1 }).expect(HttpStatus.NO_CONTENT);

      const { status, state } = await latestBattle();
      const [player] = state.playerSide.combatants;
      const [opponent] = state.opponentSide.combatants;
      const texts = state.log.map(({ text }) => text);

      expect(status).toBe(BattleStatus.Ongoing);
      expect(state.turn).toBe(2);
      expect(player.currentHp).toBeLessThan(player.maxHp);
      expect(opponent.currentHp).toBeLessThan(opponent.maxHp);
      expect(texts).toContain('Battlemon used Battle Tap!');
      expect(texts).toContainEqual(
        expect.stringMatching(/^The wild Wildmon used Battle Wave [1-4]!$/),
      );
    });

    it('wins the battle once the wild Pokémon faints', async () => {
      await data.addPokemon(signedIn.userId, 1, { level: 100 });
      await startBattle(1);

      await send('/turn', { moveSlot: 1 }).expect(HttpStatus.NO_CONTENT);

      const { status, state } = await latestBattle();

      expect(status).toBe(BattleStatus.Won);
      expect(state.log.slice(-2)).toMatchObject([
        { turn: 2, text: 'You won!' },
        {
          turn: 2,
          text: 'Battlemon is at the max level and gained no XP.',
        },
      ]);

      await send('/turn', { moveSlot: 1 }).expect(HttpStatus.CONFLICT);
    });

    it('plays two turns sent at the same time one after the other', async () => {
      await data.addPokemon(signedIn.userId, 1, { level: 50 });
      await startBattle();
      await changeState((state) => {
        for (const side of [state.playerSide, state.opponentSide]) {
          side.combatants[0].maxHp = 5000;
          side.combatants[0].currentHp = 5000;
        }
      });

      const responses = await Promise.all([
        send('/turn', { moveSlot: 1 }),
        send('/turn', { moveSlot: 1 }),
      ]);

      expect(responses.map(({ status }) => status)).toEqual([204, 204]);

      const { state } = await latestBattle();
      const taps = state.log.filter(
        ({ moveName }) => moveName === 'Battle Tap',
      );

      expect(state.turn).toBe(3);
      expect(taps.map(({ turn }) => turn)).toEqual([1, 2]);
    });

    it.each([0, 5, 1.5, '1', undefined])(
      'rejects move slot %s',
      async (moveSlot) => {
        await send('/turn', { moveSlot }).expect(
          HttpStatus.UNPROCESSABLE_ENTITY,
        );
      },
    );

    it('refuses an empty move slot and leaves the battle as it was', async () => {
      await data.addPokemon(signedIn.userId, 1);
      await startBattle();
      const before = await latestBattle();

      await send('/turn', { moveSlot: 2 }).expect(HttpStatus.NOT_FOUND);

      expect(await latestBattle()).toEqual(before);
    });
  });

  describe('switching', () => {
    it('switches to the chosen Pokémon', async () => {
      await data.addPokemon(signedIn.userId, 1, { level: 50 });
      await data.addPokemon(signedIn.userId, 2, { level: 50 });
      await startBattle();

      await send('/switch', { combatantIndex: 1 }).expect(
        HttpStatus.NO_CONTENT,
      );

      const { turn, playerSide } = (await latestBattle()).state;

      expect(turn).toBe(2);
      expect(playerSide.activeIndex).toBe(1);
      expect(playerSide.combatants[1].currentHp).toBeLessThan(218);
    });

    it('refuses the active Pokémon and one outside the battle', async () => {
      await data.addPokemon(signedIn.userId, 1);
      await startBattle();

      await send('/switch', { combatantIndex: 0 }).expect(HttpStatus.CONFLICT);
      await send('/switch', { combatantIndex: 1 }).expect(HttpStatus.NOT_FOUND);
    });
  });

  describe('sending out', () => {
    it('sends out the chosen Pokémon after a faint', async () => {
      await startBattleAwaitingSendOut();

      await send('/turn', { moveSlot: 1 }).expect(HttpStatus.CONFLICT);
      await send('/send-out', { combatantIndex: 0 }).expect(
        HttpStatus.CONFLICT,
      );
      await send('/send-out', { combatantIndex: 1 }).expect(
        HttpStatus.NO_CONTENT,
      );

      const { state } = await latestBattle();

      expect(state).toMatchObject({ turn: 2, isAwaitingSendOut: false });
      expect(state.playerSide.activeIndex).toBe(1);
      expect(state.log.at(-1)).toMatchObject({
        turn: 1,
        text: 'Go! Battlemon!',
      });
    });

    it('refuses when no Pokémon needs to be sent out', async () => {
      await data.addPokemon(signedIn.userId, 1);
      await startBattle();

      const { body } = await send('/send-out', { combatantIndex: 0 }).expect(
        HttpStatus.CONFLICT,
      );

      expect(body.message).toBe("There's no Pokémon to send out right now.");
    });
  });

  it.each(['/switch', '/send-out'])(
    'rejects an invalid combatant index on %s',
    async (path) => {
      for (const combatantIndex of [-1, 0.5, '0', undefined]) {
        await send(path, { combatantIndex }).expect(
          HttpStatus.UNPROCESSABLE_ENTITY,
        );
      }
    },
  );

  describe('forfeiting', () => {
    it('runs from the battle, even while awaiting a send-out', async () => {
      await startBattleAwaitingSendOut();

      await send('/forfeit').expect(HttpStatus.NO_CONTENT);

      const { status, state } = await latestBattle();

      expect(status).toBe(BattleStatus.Forfeited);
      expect(state.log.at(-1)?.text).toBe('You got away safely!');
    });

    it('refuses when there is no battle in progress', async () => {
      const { body } = await send('/forfeit').expect(HttpStatus.CONFLICT);

      expect(body.message).toBe('This battle has already ended.');
    });
  });

  describe('throwing a ball', () => {
    it('catches the wild Pokémon, which joins the party', async () => {
      const activeId = await data.addPokemon(signedIn.userId, 1, {
        level: 50,
        experience: 50_000,
      });
      await data.addBalls(signedIn.userId, data.masterBallId, 2);
      await startBattle();

      await send('/throw-ball', { pokeballId: data.masterBallId }).expect(
        HttpStatus.NO_CONTENT,
      );

      const { status, state } = await latestBattle();

      expect(status).toBe(BattleStatus.Caught);
      expect(state.log.slice(2).map(({ text }) => text)).toEqual([
        'You threw a Master Ball!',
        'Gotcha! Wildmon was caught!',
        'Battlemon gained 375 XP!',
      ]);
      expect(await findPokemon(state.caughtPokemonId!)).toMatchObject({
        userId: signedIn.userId,
        speciesId: data.wildmon.id,
        level: 50,
        experience: 50_000,
        gender: PokemonGender.Male,
        partyPosition: 2,
        pokeballId: data.masterBallId,
      });
      expect(await findPokemon(activeId)).toMatchObject({ experience: 50_375 });
      expect(await countBalls(data.masterBallId)).toBe(1);
    });

    it('uses up the ball and a turn when the Pokémon breaks free', async () => {
      await data.addPokemon(signedIn.userId, 1, { level: 50 });
      await data.addBalls(signedIn.userId, data.ballId, 1);
      await startBattle();
      const chance = vi.spyOn(random, 'chance').mockReturnValueOnce(false);

      await send('/throw-ball', { pokeballId: data.ballId }).expect(
        HttpStatus.NO_CONTENT,
      );

      const { status, state } = await latestBattle();

      expect(chance.mock.calls[0][0]).toBeCloseTo(17.647, 3);
      expect(status).toBe(BattleStatus.Ongoing);
      expect(state.turn).toBe(2);
      expect(state.playerSide.combatants[0].currentHp).toBeLessThan(218);
      expect(await countBalls(data.ballId)).toBe(0);

      await send('/throw-ball', { pokeballId: data.ballId }).expect(
        HttpStatus.CONFLICT,
      );
      expect((await latestBattle()).state).toEqual(state);
    });

    it('refuses a battle against a trainer, without using the ball', async () => {
      await data.addPokemon(signedIn.userId, 1);
      await data.addBalls(signedIn.userId, data.ballId, 1);
      await startBattle();
      await db.update(battles).set({ type: BattleType.Trainer });

      await send('/throw-ball', { pokeballId: data.ballId }).expect(
        HttpStatus.CONFLICT,
      );
      expect(await countBalls(data.ballId)).toBe(1);
    });

    it('refuses a ball that does not exist', async () => {
      await send('/throw-ball', { pokeballId: data.tapId }).expect(
        HttpStatus.NOT_FOUND,
      );
      await send('/throw-ball', { pokeballId: 'ball' }).expect(
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    });
  });

  describe('experience', () => {
    const winWithBench = async (isXpShareEnabled: boolean) => {
      await db
        .update(users)
        .set({ isXpShareEnabled })
        .where(eq(users.id, signedIn.userId));

      const level = { level: 50, experience: 50_900 };
      const activeId = await data.addPokemon(signedIn.userId, 1, level);
      const benchedId = await data.addPokemon(signedIn.userId, 2, level);
      await startBattle();
      await weakenOpponent();
      await send('/turn', { moveSlot: 1 }).expect(HttpStatus.NO_CONTENT);

      return {
        active: await findPokemon(activeId),
        benched: await findPokemon(benchedId),
        state: (await latestBattle()).state,
      };
    };

    it('is paid to the Pokémon that fought, which can level up', async () => {
      const { active, benched, state } = await winWithBench(false);

      expect(active).toMatchObject({ experience: 51_275, level: 51 });
      expect(benched).toMatchObject({ experience: 50_900, level: 50 });
      expect(state.experienceGains).toEqual([
        {
          combatantIndex: 0,
          earnedExperience: 375,
          levelBefore: 50,
          levelAfter: 51,
          isFromExperienceShare: false,
          isAtMaxLevel: false,
        },
      ]);
      expect(state.log.at(-1)?.text).toBe(
        'Battlemon gained 375 XP and grew to level 51!',
      );
    });

    it('is shared with the rest of the party by the XP Share', async () => {
      const { active, benched, state } = await winWithBench(true);

      expect(active.experience).toBe(51_275);
      expect(benched.experience).toBe(51_025);
      expect(state.experienceGains).toHaveLength(2);
    });

    it('is not paid for running from an unbeaten Pokémon', async () => {
      const id = await data.addPokemon(signedIn.userId, 1, {
        level: 50,
        experience: 50_000,
      });
      await startBattle();
      await send('/forfeit').expect(HttpStatus.NO_CONTENT);

      expect(await findPokemon(id)).toMatchObject({ experience: 50_000 });
    });
  });

  describe('during a battle', () => {
    const sendTo = (method: 'post' | 'delete', path: string, body?: object) =>
      request(app!.getHttpServer())
        [method](path)
        .set('Cookie', signedIn.cookie)
        .send(body);

    it('tells the party and the trade picker about the battle', async () => {
      const activeId = await data.addPokemon(signedIn.userId, 1);
      const boxedId = await data.addPokemon(signedIn.userId, null);

      const view = async (path: string) => {
        const { body } = await request(app!.getHttpServer())
          .get(path)
          .set('Cookie', signedIn.cookie)
          .expect(HttpStatus.OK);

        return body;
      };

      expect((await view('/party')).isBattleOngoing).toBe(false);

      await startBattle();

      expect((await view('/party')).isBattleOngoing).toBe(true);
      expect(await view('/trading/tradeable-pokemon')).toMatchObject([
        { id: activeId, isInBattle: true },
        { id: boxedId, isInBattle: false },
      ]);
    });

    it('refuses to change the party or release a Pokémon', async () => {
      const firstId = await data.addPokemon(signedIn.userId, 1);
      const secondId = await data.addPokemon(signedIn.userId, 2);
      const boxedId = await data.addPokemon(signedIn.userId, null);
      await startBattle();

      const attempts = () => [
        sendTo('post', '/party/order', { pokemonIds: [secondId, firstId] }),
        sendTo('post', `/party/pokemon/${boxedId}`),
        sendTo('delete', `/party/pokemon/${firstId}`),
        sendTo('post', '/party/pokemon/swap', {
          joiningPokemonId: boxedId,
          leavingPokemonId: firstId,
        }),
        sendTo('delete', `/box/${boxedId}`),
      ];

      for (const attempt of attempts()) {
        const { body } = await attempt.expect(HttpStatus.CONFLICT);

        expect(body.message).toBe('You are already in a battle.');
      }

      await send('/forfeit').expect(HttpStatus.NO_CONTENT);

      for (const attempt of attempts().slice(0, 1)) {
        await attempt.expect(HttpStatus.NO_CONTENT);
      }
    });

    it('refuses to trade only the Pokémon in the battle', async () => {
      const activeId = await data.addPokemon(signedIn.userId, 1);
      await data.addPokemon(signedIn.userId, 2);
      const boxedId = await data.addPokemon(signedIn.userId, null);
      await db
        .update(users)
        .set({ money: 5000 })
        .where(eq(users.id, signedIn.userId));
      await startBattle();

      const { body } = await sendTo('post', '/trading/listings', {
        pokemonId: activeId,
      }).expect(HttpStatus.CONFLICT);

      expect(body.message).toBe(
        'Battlemon is taking part in a battle. Finish the battle first.',
      );
      await sendTo('post', '/trading/listings', {
        pokemonId: boxedId,
      }).expect(HttpStatus.CREATED);
    });
  });

  it('deletes only battles that ended more than a week ago', async () => {
    await data.addPokemon(signedIn.userId, 1);
    const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000);

    for (const updatedAt of [daysAgo(8), daysAgo(6)]) {
      await startBattle();
      await send('/forfeit').expect(HttpStatus.NO_CONTENT);
      const { id } = await latestBattle();
      await db.update(battles).set({ updatedAt }).where(eq(battles.id, id));
    }

    await startBattle();
    const [, recent, ongoing] = await listBattles();
    await db
      .update(battles)
      .set({ updatedAt: daysAgo(8) })
      .where(eq(battles.id, ongoing.id));

    await app!.get(DeleteEndedBattlesService).deleteEndedBattles();

    expect((await listBattles()).map(({ id }) => id)).toEqual([
      recent.id,
      ongoing.id,
    ]);
  });
});
