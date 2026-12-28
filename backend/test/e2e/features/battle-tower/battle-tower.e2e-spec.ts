import { HttpStatus, type INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import { and, eq } from 'drizzle-orm';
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
import { BattleStatus } from '../../../../src/common/types/battle-status.enum.js';
import { SpeciesTrait } from '../../../../src/common/types/species-trait.enum.js';
import { battles } from '../../../../src/database/schemas/battles.schema.js';
import { pokemon } from '../../../../src/database/schemas/pokemon.schema.js';
import { speciesBaseMoves } from '../../../../src/database/schemas/species-base-moves.schema.js';
import { species } from '../../../../src/database/schemas/species.schema.js';
import {
  type TowerRun,
  towerRuns,
} from '../../../../src/database/schemas/tower-runs.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { EventsService } from '../../../../src/events/events.service.js';
import { BattleType } from '../../../../src/common/types/battle-type.enum.js';
import { BattleEndedEvent } from '../../../../src/features/battle/events/battle-ended.event.js';
import { TowerFloorClearedEvent } from '../../../../src/features/battle/events/tower-floor-cleared.event.js';
import { PokemonLevelledUpEvent } from '../../../../src/features/pokemon/events/pokemon-levelled-up.event.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';
import { insertBattleData } from '../battle/battle.data.js';

describe('Battle Tower (e2e)', () => {
  let app: INestApplication<Server> | undefined;
  let db: Database;
  let signedIn: { userId: string; cookie: string };
  let data: Awaited<ReturnType<typeof insertBattleData>>;
  let teamIds: string[];

  const send = (method: 'get' | 'post' | 'delete', path: string) =>
    request(app!.getHttpServer())[method](path).set('Cookie', signedIn.cookie);

  const startRun = (pokemonIds: unknown = teamIds) =>
    send('post', '/battle-tower/run').send({ pokemonIds });

  const climb = () => send('post', '/battle-tower/run/climb');

  const reorder = (pokemonIds: string[]) =>
    send('post', '/battle-tower/run/order').send({ pokemonIds });

  const quitRun = () => send('delete', '/battle-tower/run');

  const getTower = async () =>
    (await send('get', '/battle-tower').expect(HttpStatus.OK)).body;

  const getBattle = async () =>
    (await send('get', '/battle').expect(HttpStatus.OK)).body;

  const getUser = async () => {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, signedIn.userId));

    return user;
  };

  const getRun = async () => {
    const [run] = await db
      .select()
      .from(towerRuns)
      .where(eq(towerRuns.userId, signedIn.userId));

    return run;
  };

  const setRun = (changes: Partial<TowerRun>) =>
    db
      .update(towerRuns)
      .set(changes)
      .where(eq(towerRuns.userId, signedIn.userId));

  const winBattle = async (change?: (state: BattleState) => void) => {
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
      combatant.moveIds = [data.tapId];
    });
    state.playerSide.combatants[state.playerSide.activeIndex].moveIds = [
      data.tapId,
    ];
    change?.(state);
    await db.update(battles).set({ state }).where(eq(battles.id, id));
    await send('post', '/battle/turn')
      .send({ moveSlot: 1 })
      .expect(HttpStatus.NO_CONTENT);
  };

  beforeAll(async () => {
    const created = await createApp();
    app = created.app;
    db = created.db;
  });

  beforeEach(async () => {
    signedIn = await signInAsNewUser(app!, db);
    data = await insertBattleData(db);
    teamIds = [];

    await db
      .update(species)
      .set({ wildMinLevel: 1, wildMaxLevel: 100 })
      .where(eq(species.id, data.wildmon.id));
    await db.delete(pokemon).where(eq(pokemon.userId, signedIn.userId));

    for (const position of [1, 2, null, null, null, null]) {
      teamIds.push(
        await data.addPokemon(signedIn.userId, position, { level: 90 }),
      );
    }
  });

  afterEach(async () => {
    await db.delete(users).where(eq(users.id, signedIn.userId));
    await data.deleteBattleData();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('refuses guests', async () => {
    const server = app!.getHttpServer();

    await request(server).get('/battle-tower').expect(HttpStatus.UNAUTHORIZED);
    await request(server)
      .post('/battle-tower/run')
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('shows the lobby, and the Pokémon to pick from', async () => {
    const heldId = await data.addPokemon(signedIn.userId, null, {
      level: 95,
      isOnTradeHold: true,
    });
    const strongId = await data.addPokemon(signedIn.userId, null, {
      level: 99,
    });

    expect(await getTower()).toEqual({
      bestTowerFloor: 0,
      battlePoints: 0,
      topFloor: 1000,
      teamSize: 6,
      boxPickerSize: 30,
      isBattleOngoing: false,
      activeRun: null,
      endedRun: null,
    });

    const listIds = async (query: string) => {
      const { body } = await send(
        'get',
        `/battle-tower/pokemon?${query}`,
      ).expect(HttpStatus.OK);

      return body.map(({ id }: { id: string }) => id);
    };

    expect(await listIds('from=party')).toEqual(teamIds.slice(0, 2));

    const boxIds = await listIds('from=box&search=battlemon');

    expect(boxIds[0]).toBe(strongId);
    expect(boxIds).not.toContain(heldId);
    expect(boxIds).toHaveLength(5);
    expect(await listIds('from=box&search=nothing')).toEqual([]);

    await send('get', '/battle-tower/pokemon').expect(
      HttpStatus.UNPROCESSABLE_ENTITY,
    );
  });

  it('starts a run with 6 different Pokémon of the player', async () => {
    await startRun(teamIds.slice(1)).expect(HttpStatus.UNPROCESSABLE_ENTITY);
    await startRun([...teamIds.slice(1), teamIds[1]]).expect(
      HttpStatus.UNPROCESSABLE_ENTITY,
    );
    await startRun([
      ...teamIds.slice(1),
      '00000000-0000-7000-8000-000000000000',
    ]).expect(HttpStatus.NOT_FOUND);

    const heldId = await data.addPokemon(signedIn.userId, null, {
      isOnTradeHold: true,
    });

    await startRun([...teamIds.slice(1), heldId]).expect(HttpStatus.CONFLICT);
    expect(await getRun()).toBeUndefined();

    await startRun(teamIds.toReversed()).expect(HttpStatus.NO_CONTENT);

    const { activeRun } = await getTower();

    expect(activeRun).toMatchObject({
      floor: 1,
      floorsClimbed: 0,
      battlePointsEarned: 0,
      previousCheckpoint: 0,
      nextCheckpoint: 10,
      isCheckpointReached: false,
      opponentLevel: 1,
      opponentBoost: 0,
      opponentTeamSize: 3,
      isInBattle: false,
    });
    expect(
      activeRun.team.map(({ pokemonId }: { pokemonId: string }) => pokemonId),
    ).toEqual(teamIds.toReversed());
    expect(activeRun.team[0]).toMatchObject({
      name: 'Battlemon',
      level: 90,
      currentHp: activeRun.team[0].maxHp,
    });

    const { body } = await startRun().expect(HttpStatus.CONFLICT);

    expect(body.message).toBe(
      "You're already climbing the Battle Tower. Finish or quit that run first.",
    );
  });

  it('climbs a floor, keeping the damage and saving the XP', async () => {
    await climb().expect(HttpStatus.CONFLICT);
    await startRun();
    await climb().expect(HttpStatus.NO_CONTENT);

    const battle = await getBattle();

    expect(battle).toMatchObject({
      type: 'battle-tower',
      payout: null,
      gym: null,
      eliteFourRun: null,
      towerRun: { floor: 1, isActive: true, hasBattleEndedRun: false },
    });
    expect(battle.trainer.name).toMatch(/^Tower Trainer /);
    expect(battle.opponentTeam).toHaveLength(3);
    expect(
      battle.opponentTeam.every(
        ({ level, isRevealed }: { level: number; isRevealed: boolean }) =>
          level === 1 && isRevealed,
      ),
    ).toBe(true);

    expect(await getTower()).toMatchObject({
      isBattleOngoing: true,
      activeRun: { isInBattle: true },
    });
    await climb().expect(HttpStatus.CONFLICT);
    await quitRun().expect(HttpStatus.CONFLICT);
    await reorder(teamIds.toReversed()).expect(HttpStatus.CONFLICT);

    await winBattle((state) => {
      state.playerSide.combatants[0].currentHp = 50;
      state.playerSide.combatants[1].currentHp = 0;
    });

    const won = await getBattle();

    expect(won).toMatchObject({
      status: 'won',
      towerRun: {
        floor: 1,
        isActive: true,
        hasBattleEndedRun: false,
        isCheckpointCleared: false,
        floorBattlePoints: 1,
        floorsClimbed: 1,
        battlePointsEarned: 1,
        nextCheckpoint: 10,
      },
    });
    expect(won.experienceGains).toHaveLength(1);

    const { team, floor } = await getRun();

    expect(floor).toBe(2);
    expect(team[0].currentHp).toBeLessThanOrEqual(50);
    expect(team[1].currentHp).toBe(0);
    expect(team[0].savedExperience).toBe(
      won.experienceGains[0].earnedExperience,
    );
    expect(await getUser()).toMatchObject({
      battlePoints: 0,
      bestTowerFloor: 0,
    });

    await reorder(teamIds.toSpliced(0, 2, teamIds[1], teamIds[0])).expect(
      HttpStatus.NO_CONTENT,
    );
    await climb().expect(HttpStatus.NO_CONTENT);

    const next = await getBattle();

    expect(next.team[0]).toMatchObject({ isFainted: true, isActive: false });
    expect(next.team[1]).toMatchObject({
      isActive: true,
      currentHp: team[0].currentHp,
    });
  });

  it('refuses an order with other Pokémon', async () => {
    const otherId = await data.addPokemon(signedIn.userId, null);

    await reorder(teamIds).expect(HttpStatus.CONFLICT);
    await startRun();
    await reorder([...teamIds.slice(1), otherId]).expect(HttpStatus.CONFLICT);
  });

  it('heals the team at a checkpoint, which pays more points', async () => {
    await startRun();
    await setRun({ floor: 10, battlePointsEarned: 9 });
    await climb();
    expect((await getBattle()).opponentTeam).toHaveLength(6);
    await winBattle((state) => {
      state.playerSide.combatants[1].currentHp = 0;
    });

    expect((await getBattle()).towerRun).toMatchObject({
      isCheckpointCleared: true,
      floorBattlePoints: 6,
      nextCheckpoint: 25,
    });

    const { activeRun } = await getTower();

    expect(activeRun).toMatchObject({
      floor: 11,
      battlePointsEarned: 15,
      isCheckpointReached: true,
    });
    expect(
      activeRun.team.every(
        (member: { currentHp: number; maxHp: number }) =>
          member.currentHp === member.maxHp,
      ),
    ).toBe(true);
  });

  it('pays the saved XP and the points when the run is lost', async () => {
    const emit = vi.spyOn(app!.get(EventsService), 'emit');

    await startRun();

    const { team } = await getRun();

    await setRun({
      floor: 5,
      battlePointsEarned: 4,
      team: team.map((member, index) => ({
        ...member,
        savedExperience: index === 0 ? 2500 : 0,
      })),
    });
    await climb();
    await send('post', '/battle/forfeit').expect(HttpStatus.NO_CONTENT);

    const battle = await getBattle();

    expect(battle).toMatchObject({
      status: 'forfeited',
      towerRun: {
        floor: 5,
        isActive: false,
        hasBattleEndedRun: true,
        floorsClimbed: 4,
        battlePointsEarned: 4,
        isNewBest: true,
      },
      experienceGains: [
        { earnedExperience: 2500, levelBefore: 90, levelAfter: 92 },
      ],
    });

    const tower = await getTower();

    expect(tower).toMatchObject({
      bestTowerFloor: 4,
      battlePoints: 4,
      activeRun: null,
      endedRun: { floorsClimbed: 4, battlePointsEarned: 4, isNewBest: true },
    });
    expect(tower.endedRun.team[0]).toMatchObject({
      name: 'Battlemon',
      payment: { earnedExperience: 2500, levelBefore: 90, levelAfter: 92 },
    });

    const [leader] = await db
      .select({ level: pokemon.level })
      .from(pokemon)
      .where(eq(pokemon.id, teamIds[0]));

    expect(leader.level).toBe(92);
    expect(emit).toHaveBeenCalledWith(
      new BattleEndedEvent(
        signedIn.userId,
        BattleType.BattleTower,
        BattleStatus.Forfeited,
      ),
      new PokemonLevelledUpEvent(signedIn.userId, 92),
    );
    await climb().expect(HttpStatus.CONFLICT);
  });

  it('pays when the player quits, and keeps a better best floor', async () => {
    const emit = vi.spyOn(app!.get(EventsService), 'emit');

    await quitRun().expect(HttpStatus.CONFLICT);
    await db
      .update(users)
      .set({ bestTowerFloor: 20, battlePoints: 7 })
      .where(eq(users.id, signedIn.userId));
    await startRun();
    await climb();
    await winBattle();

    const { team } = await getRun();

    team[0].savedExperience = 2500;
    await setRun({ team });
    await quitRun().expect(HttpStatus.NO_CONTENT);

    expect(emit.mock.calls.flat()).toEqual(
      expect.arrayContaining([
        new TowerFloorClearedEvent(signedIn.userId, 1),
        new PokemonLevelledUpEvent(signedIn.userId, 92),
      ]),
    );

    expect(await getTower()).toMatchObject({
      bestTowerFloor: 20,
      battlePoints: 8,
      endedRun: { floorsClimbed: 1, isNewBest: false },
    });
    expect((await getBattle()).towerRun).toMatchObject({
      isActive: false,
      hasBattleEndedRun: false,
    });
    await startRun().expect(HttpStatus.NO_CONTENT);
  });

  it('meets legendaries only after floor 50', async () => {
    const opponentNames = async () =>
      (await getBattle()).opponentTeam.map(({ name }: { name: string }) =>
        name.replace('Shiny ', ''),
      );

    await db
      .update(species)
      .set({ traits: [SpeciesTrait.Mythical] })
      .where(eq(species.id, data.wildmon.id));
    await db
      .update(species)
      .set({ wildMinLevel: 1, wildMaxLevel: 100 })
      .where(eq(species.id, data.battlemon.id));
    await db
      .insert(speciesBaseMoves)
      .values({ speciesId: data.battlemon.id, moveId: data.tapId });
    await startRun();
    await setRun({ floor: 50 });
    await climb();

    expect(new Set(await opponentNames())).toEqual(new Set(['Battlemon']));

    await winBattle();
    await db
      .update(species)
      .set({ wildMinLevel: null, wildMaxLevel: null })
      .where(eq(species.id, data.battlemon.id));
    await climb().expect(HttpStatus.NO_CONTENT);

    expect(new Set(await opponentNames())).toEqual(new Set(['Wildmon']));
  });

  it('ends the run after the top floor', async () => {
    await startRun();
    await setRun({ floor: 1000 });
    await climb();
    await winBattle();

    expect(await getBattle()).toMatchObject({
      status: 'won',
      towerRun: { floor: 1000, isActive: false, hasBattleEndedRun: true },
    });
    expect(await getTower()).toMatchObject({
      bestTowerFloor: 1000,
      endedRun: { floorsClimbed: 1000 },
    });
  });

  it('keeps the Pokémon of a run from being traded or released', async () => {
    await startRun();

    const message = 'Battlemon is in a Battle Tower run. Quit the run first.';
    const release = await send('delete', `/box/${teamIds[5]}`).expect(
      HttpStatus.CONFLICT,
    );
    const listing = await send('post', '/trading/listings')
      .send({ pokemonId: teamIds[5] })
      .expect(HttpStatus.CONFLICT);
    const { body: details } = await send('get', `/box/${teamIds[5]}`);
    const { body: tradeable } = await send(
      'get',
      '/trading/tradeable-pokemon?search=battlemon',
    );

    expect(release.body.message).toBe(message);
    expect(listing.body.message).toBe(message);
    expect(details.isInTowerRun).toBe(true);
    expect(
      tradeable.every(
        ({ isInTowerRun }: { isInTowerRun: boolean }) => isInTowerRun,
      ),
    ).toBe(true);

    await quitRun();
    await send('delete', `/box/${teamIds[5]}`).expect(HttpStatus.NO_CONTENT);
  });
});
