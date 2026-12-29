import { HttpStatus, type INestApplication } from '@nestjs/common';
import { eq, inArray } from 'drizzle-orm';
import type { Server } from 'node:http';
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
import { Generation } from '../../../../src/common/types/generation.enum.js';
import { InventoryItemType } from '../../../../src/common/types/inventory-item-type.enum.js';
import { MoveCategory } from '../../../../src/common/types/move-category.enum.js';
import { MoveDamageClass } from '../../../../src/common/types/move-damage-class.enum.js';
import { PokeballType } from '../../../../src/common/types/pokeball-type.enum.js';
import { PokemonType } from '../../../../src/common/types/pokemon-type.enum.js';
import { moves } from '../../../../src/database/schemas/moves.schema.js';
import { pokeballs } from '../../../../src/database/schemas/pokeballs.schema.js';
import { sessions } from '../../../../src/database/schemas/sessions.schema.js';
import { speciesBaseMoves } from '../../../../src/database/schemas/species-base-moves.schema.js';
import { species } from '../../../../src/database/schemas/species.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { createApp } from '../../support/create-app.js';
import { buildSpecies } from '../pokedex/pokedex.data.js';

describe('POST /auth/register (e2e)', () => {
  let app: INestApplication<Server>;
  let db: Database;
  let chimcharId: string;
  let ballIds: Record<string, string>;
  let moveIds: string[];
  let testNumber = 0;

  /** A different address in each test, so they don't share a rate limit. */
  const ip = () => `203.0.113.${testNumber}`;

  const register = (overrides: Record<string, string> = {}) =>
    request(app.getHttpServer())
      .post('/auth/register')
      .set('X-Forwarded-For', ip())
      .send({
        username: 'Ash',
        email: 'ash@example.com',
        password: 'Pallet-Town-1996',
        passwordConfirmation: 'Pallet-Town-1996',
        starter: 'chimchar',
        ...overrides,
      });

  beforeAll(async () => {
    ({ app, db } = await createApp());

    const [chimchar] = await db
      .insert(species)
      .values(buildSpecies('Chimchar', 390))
      .returning({ id: species.id });
    chimcharId = chimchar.id;

    const balls = await db
      .insert(pokeballs)
      .values(
        ['poke-ball', 'great-ball'].map((slug) => ({
          slug,
          name: slug,
          description: slug,
          type: PokeballType.Standard,
          catchRateMultiplier: 1,
        })),
      )
      .returning({ id: pokeballs.id, slug: pokeballs.slug });
    ballIds = Object.fromEntries(balls.map(({ slug, id }) => [slug, id]));

    // One more than a Pokémon can have active.
    const insertedMoves = await db
      .insert(moves)
      .values(
        [1, 2, 3, 4, 5].map((number) => ({
          slug: `starter-move-${number}`,
          name: `Starter Move ${number}`,
          type: PokemonType.Fire,
          category: MoveCategory.Damage,
          damageClass: MoveDamageClass.Physical,
          power: 40,
          accuracy: 100,
          pp: 35,
          generation: Generation.One,
          tmCode: `TM90${number}`,
        })),
      )
      .returning({ id: moves.id });
    moveIds = insertedMoves.map(({ id }) => id);

    await db
      .insert(speciesBaseMoves)
      .values(moveIds.map((moveId) => ({ speciesId: chimcharId, moveId })));
  });

  beforeEach(() => {
    testNumber++;
  });

  afterEach(async () => {
    await db.delete(users);
  });

  // The other e2e files share this database.
  afterAll(async () => {
    await db.delete(species).where(eq(species.id, chimcharId));
    await db.delete(moves).where(inArray(moves.id, moveIds));
    await db
      .delete(pokeballs)
      .where(inArray(pokeballs.id, Object.values(ballIds)));
    await app.close();
  });

  it('creates the user with a starter, the starting balls and money', async () => {
    const { body } = await register().expect(HttpStatus.CREATED);

    expect(body).toEqual({
      id: expect.any(String),
      username: 'Ash',
      email: 'ash@example.com',
    });

    const user = await db.query.users.findFirst({
      where: { id: body.id },
      with: {
        inventoryItems: true,
        pokemon: { with: { pokemonMoves: true } },
      },
    });

    expect(user!.money).toBe(2000);
    expect(user!.password).not.toContain('Pallet-Town-1996');

    expect(user!.pokemon).toHaveLength(1);
    const [starter] = user!.pokemon;
    expect(starter).toMatchObject({
      speciesId: chimcharId,
      originalUserId: body.id,
      pokeballId: ballIds['poke-ball'],
      level: 5,
      experience: 5000,
      isShiny: false,
      inParty: true,
      partyPosition: 1,
    });
    expect(
      starter.pokemonMoves
        .map(({ slot }) => slot)
        .sort((a, b) => (a ?? 0) - (b ?? 0)),
    ).toEqual([1, 2, 3, 4]);

    expect(user!.inventoryItems).toHaveLength(2);
    expect(user!.inventoryItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          itemType: InventoryItemType.Pokeball,
          itemId: ballIds['poke-ball'],
          quantity: 20,
        }),
        expect.objectContaining({
          itemType: InventoryItemType.Pokeball,
          itemId: ballIds['great-ball'],
          quantity: 5,
        }),
      ]),
    );
  });

  it('does not sign the new user in', async () => {
    const { headers } = await register().expect(HttpStatus.CREATED);

    expect(headers['set-cookie']).toBeUndefined();
    expect(await db.$count(sessions)).toBe(0);
  });

  it.each([
    ['username', 'username', { email: 'gary@example.com' }],
    ['e-mail', 'email', { username: 'Gary' }],
  ])('rejects a taken %s', async (_, field, overrides) => {
    await register().expect(HttpStatus.CREATED);

    const { body } = await register(overrides).expect(
      HttpStatus.UNPROCESSABLE_ENTITY,
    );

    expect(body.message).toEqual({ [field]: [expect.any(String)] });
  });

  it('accepts a username that differs from a taken one only in case', async () => {
    await register().expect(HttpStatus.CREATED);

    await register({ username: 'ash', email: 'gary@example.com' }).expect(
      HttpStatus.CREATED,
    );
  });

  it('reports a taken username and e-mail along with the other errors', async () => {
    await register().expect(HttpStatus.CREATED);

    const { body } = await register({
      passwordConfirmation: 'different',
      starter: 'pikachu',
    }).expect(HttpStatus.UNPROCESSABLE_ENTITY);

    expect(Object.keys(body.message).sort()).toEqual([
      'email',
      'password',
      'starter',
      'username',
    ]);
  });

  it('rejects a request without a body', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/auth/register')
      .set('X-Forwarded-For', ip())
      .expect(HttpStatus.UNPROCESSABLE_ENTITY);

    expect(body.message).toEqual(expect.any(Object));
  });

  it.each([
    ['username', { email: 'gary@example.com' }],
    ['email', { username: 'Gary' }],
  ])(
    'lets only one of two simultaneous sign-ups take the %s',
    async (_, overrides) => {
      const responses = await Promise.all([register(), register(overrides)]);

      expect(
        responses.map(({ status }) => status).sort((a, b) => a - b),
      ).toEqual([HttpStatus.CREATED, HttpStatus.UNPROCESSABLE_ENTITY]);
      expect(await db.$count(users)).toBe(1);
    },
  );

  it('creates nothing when a later step fails', async () => {
    // A valid starter whose species is not in the database.
    await register({ starter: 'piplup' }).expect(
      HttpStatus.INTERNAL_SERVER_ERROR,
    );

    expect(await db.$count(users)).toBe(0);
  });

  describe('POST /auth/register/validate', () => {
    const validate = (data: Record<string, string>) =>
      request(app.getHttpServer())
        .post('/auth/register/validate')
        .set('X-Forwarded-For', ip())
        .send(data);

    it('accepts a valid field without creating a user', async () => {
      await validate({ username: 'Ash' }).expect(HttpStatus.NO_CONTENT);

      expect(await db.$count(users)).toBe(0);
    });

    it.each([
      ['invalid', { username: 'A!' }, 'username'],
      ['taken', { username: 'Ash' }, 'username'],
      ['taken', { email: 'ash@example.com' }, 'email'],
    ])('rejects an %s field: %o', async (_, data, field) => {
      await register().expect(HttpStatus.CREATED);

      const { body } = await validate(data).expect(
        HttpStatus.UNPROCESSABLE_ENTITY,
      );

      expect(Object.keys(body.message)).toEqual([field]);
    });

    it('reports a taken username and e-mail together', async () => {
      await register().expect(HttpStatus.CREATED);

      const { body } = await validate({
        username: 'Ash',
        email: 'ash@example.com',
      }).expect(HttpStatus.UNPROCESSABLE_ENTITY);

      expect(body.message).toEqual({
        username: [expect.any(String)],
        email: [expect.any(String)],
      });
    });
  });
});
