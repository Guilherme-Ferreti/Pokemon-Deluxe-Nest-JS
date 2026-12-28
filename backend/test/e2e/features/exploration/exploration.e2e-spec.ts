import { HttpStatus, type INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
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
  vi,
} from 'vitest';
import { PokemonGender } from '../../../../src/common/types/pokemon-gender.enum.js';
import { Area } from '../../../../src/common/types/area.enum.js';
import { PokemonType } from '../../../../src/common/types/pokemon-type.enum.js';
import { SpeciesTrait } from '../../../../src/common/types/species-trait.enum.js';
import { random } from '../../../../src/common/utils/random.js';
import { battles } from '../../../../src/database/schemas/battles.schema.js';
import { encounters } from '../../../../src/database/schemas/encounters.schema.js';
import { speciesBaseMoves } from '../../../../src/database/schemas/species-base-moves.schema.js';
import { species } from '../../../../src/database/schemas/species.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';
import { insertBattleData } from '../battle/battle.data.js';
import { buildSpecies } from '../pokedex/pokedex.data.js';

describe('Exploration (e2e)', () => {
  let app: INestApplication<Server> | undefined;
  let db: Database;
  let signedIn: { userId: string; cookie: string };
  let data: Awaited<ReturnType<typeof insertBattleData>>;
  let speciesIds: string[];

  const get = (path: string) =>
    request(app!.getHttpServer())
      .get(`/exploration${path}`)
      .set('Cookie', signedIn.cookie);

  const post = (path: string) =>
    request(app!.getHttpServer())
      .post(`/exploration${path}`)
      .set('Cookie', signedIn.cookie);

  const listEncounters = () =>
    db.select().from(encounters).where(eq(encounters.userId, signedIn.userId));

  const listBattles = () =>
    db.select().from(battles).where(eq(battles.userId, signedIn.userId));

  beforeAll(async () => {
    const created = await createApp();
    app = created.app;
    db = created.db;
  });

  beforeEach(async () => {
    vi.spyOn(random, 'chance').mockReturnValue(false);
    signedIn = await signInAsNewUser(app!, db);
    data = await insertBattleData(db);

    const wild = { wildMinLevel: 5, wildMaxLevel: 9 };
    const inserted = await db
      .insert(species)
      .values([
        buildSpecies('Buggy', 4202, {
          ...wild,
          types: [PokemonType.Poison, PokemonType.Bug],
        }),
        buildSpecies('Leafy', 4201, { ...wild, types: [PokemonType.Grass] }),
        buildSpecies('Tamed', 4203, { types: [PokemonType.Grass] }),
        buildSpecies('Icy', 4204, {
          ...wild,
          types: [PokemonType.Ice],
          traits: [SpeciesTrait.Legendary],
        }),
      ])
      .returning({ id: species.id });

    speciesIds = inserted.map(({ id }) => id);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await db.delete(users).where(eq(users.id, signedIn.userId));
    await db.delete(species).where(inArray(species.id, speciesIds));
    await data.deleteBattleData();
  });

  afterAll(async () => {
    await app?.close();
  });

  it.each([
    ['get', '/areas'],
    ['get', '/areas/forest'],
    ['get', '/areas/forest/species'],
    ['post', '/areas/forest/explore'],
    ['post', '/encounter/battle'],
  ] as const)('refuses guests on %s %s', async (method, path) => {
    await request(app!.getHttpServer())
      [method](`/exploration${path}`)
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('lists the areas with their types', async () => {
    const { body } = await get('/areas').expect(HttpStatus.OK);

    expect(body.isBattleOngoing).toBe(false);
    expect(body.areas).toHaveLength(9);
    expect(body.areas[1]).toEqual({ slug: 'forest', types: ['grass', 'bug'] });
  });

  it('lists the wild species of an area in Pokédex order', async () => {
    const { body } = await get('/areas/forest/species').expect(HttpStatus.OK);

    expect(body).toEqual([
      { slug: 'leafy', name: 'Leafy', types: ['grass'], portrait: 'leafy.png' },
      {
        slug: 'buggy',
        name: 'Buggy',
        types: ['poison', 'bug'],
        portrait: 'buggy.png',
      },
    ]);
  });

  it('does not find an unknown area', async () => {
    await get('/areas/moon').expect(HttpStatus.NOT_FOUND);
    await get('/areas/moon/species').expect(HttpStatus.NOT_FOUND);
    await post('/areas/moon/explore').expect(HttpStatus.NOT_FOUND);
  });

  it('meets a wild Pokémon, which the next one replaces', async () => {
    expect((await get('/areas/forest')).body).toEqual({
      slug: 'forest',
      types: ['grass', 'bug'],
      isBattleOngoing: false,
      encounter: null,
    });

    await post('/areas/forest/explore').expect(HttpStatus.NO_CONTENT);

    const { encounter } = (await get('/areas/forest')).body;

    expect(encounter.kind).toBe('pokemon');
    expect(encounter.name).toMatch(/^(Leafy|Buggy)$/);
    expect(encounter.level).toBeGreaterThanOrEqual(5);
    expect(encounter.level).toBeLessThanOrEqual(9);
    expect(encounter.rareTrait).toBeNull();

    await post('/areas/snowy-peak/explore').expect(HttpStatus.NO_CONTENT);

    expect((await get('/areas/forest')).body.encounter).toBeNull();
    expect((await get('/areas/snowy-peak')).body.encounter).toMatchObject({
      types: ['ice'],
      rareTrait: 'legendary',
    });
    expect(await listEncounters()).toHaveLength(1);
  });

  it('battles the encounter, and explores again only once it ends', async () => {
    await data.addPokemon(signedIn.userId, 1, { level: 50 });
    await db.insert(encounters).values({
      userId: signedIn.userId,
      area: Area.Coast,
      speciesId: data.wildmon.id,
      level: 7,
      gender: PokemonGender.Male,
      isShiny: true,
    });

    await post('/encounter/battle').expect(HttpStatus.NO_CONTENT);

    const [{ state }] = await listBattles();

    expect(state.area).toBe('coast');
    expect(state.opponentSide.combatants).toMatchObject([
      { speciesId: data.wildmon.id, level: 7, gender: 'male', isShiny: true },
    ]);
    expect(await listEncounters()).toEqual([]);
    expect((await get('/areas')).body.isBattleOngoing).toBe(true);
    expect((await get('/areas/coast')).body.isBattleOngoing).toBe(true);

    await post('/areas/forest/explore').expect(HttpStatus.CONFLICT);

    await request(app!.getHttpServer())
      .post('/battle/forfeit')
      .set('Cookie', signedIn.cookie)
      .expect(HttpStatus.NO_CONTENT);

    const { body: battle } = await request(app!.getHttpServer())
      .get('/battle')
      .set('Cookie', signedIn.cookie);

    expect(battle.area).toBe('coast');
    await post('/areas/forest/explore').expect(HttpStatus.NO_CONTENT);
  });

  it('starts only one of two battles started at the same time', async () => {
    await data.addPokemon(signedIn.userId, 1);
    await post('/areas/forest/explore').expect(HttpStatus.NO_CONTENT);

    const responses = await Promise.all([
      post('/encounter/battle'),
      post('/encounter/battle'),
    ]);

    expect(
      responses.map(({ status }) => status).toSorted((a, b) => a - b),
    ).toEqual([204, 409]);
    expect(await listBattles()).toHaveLength(1);
  });

  it('meets a trainer now and then, who battles with their whole team', async () => {
    vi.spyOn(random, 'chance').mockReturnValueOnce(true);
    vi.spyOn(random, 'integer').mockImplementation((_, max) => max);
    await data.addPokemon(signedIn.userId, 1);

    await post('/areas/forest/explore').expect(HttpStatus.NO_CONTENT);

    const { encounter } = (await get('/areas/forest')).body;

    expect(encounter).toMatchObject({
      kind: 'trainer',
      payout: 900,
      levelRange: '9',
    });
    expect(encounter.team).toHaveLength(3);
    expect(encounter.team[0]).toEqual({
      name: expect.stringMatching(/^(Leafy|Buggy)$/),
      portrait: expect.any(String),
    });

    await db
      .insert(speciesBaseMoves)
      .values(
        speciesIds.map((speciesId) => ({ speciesId, moveId: data.tapId })),
      );
    await post('/encounter/battle').expect(HttpStatus.NO_CONTENT);

    const [{ type, state }] = await listBattles();

    expect(type).toBe('trainer');
    expect(state.area).toBe('forest');
    expect(state.trainer).toEqual({
      id: null,
      name: encounter.name,
      payout: 900,
    });
    expect(state.opponentSide.combatants).toHaveLength(3);
    expect(await listEncounters()).toEqual([]);

    await post('/areas/forest/explore').expect(HttpStatus.CONFLICT);
  });

  it('refuses to battle without an encounter', async () => {
    const { body } = await post('/encounter/battle').expect(
      HttpStatus.CONFLICT,
    );

    expect(body.message).toBe(
      'There is no wild Pokémon to battle. Explore an area first.',
    );
  });

  it('keeps the encounter when the battle cannot start', async () => {
    await post('/areas/forest/explore').expect(HttpStatus.NO_CONTENT);
    await post('/encounter/battle').expect(HttpStatus.CONFLICT);

    expect(await listEncounters()).toHaveLength(1);
  });
});
