import { HttpStatus, type INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import { and, asc, eq, isNotNull } from 'drizzle-orm';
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
import { pokemon } from '../../../../src/database/schemas/pokemon.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';
import { insertPartyData } from './party.data.js';

describe('Party (e2e)', () => {
  let app: INestApplication<Server> | undefined;
  let db: Database;
  let signedIn: { userId: string; cookie: string };
  let data: Awaited<ReturnType<typeof insertPartyData>>;

  const send = (method: 'get' | 'post' | 'delete', path = '', body?: object) =>
    request(app!.getHttpServer())
      [method](`/party${path}`)
      .set('Cookie', signedIn.cookie)
      .send(body);

  const reorder = (pokemonIds: string[]) =>
    send('post', '/order', { pokemonIds });
  const add = (id: string) => send('post', `/pokemon/${id}`);
  const remove = (id: string) => send('delete', `/pokemon/${id}`);
  const swap = (joiningPokemonId: string, leavingPokemonId: string) =>
    send('post', '/pokemon/swap', { joiningPokemonId, leavingPokemonId });

  const addToBox = (attributes = {}) =>
    data.addPokemon(signedIn.userId, null, attributes);

  const fillParty = async (size: number, userId = signedIn.userId) => {
    const ids: string[] = [];

    for (let position = 1; position <= size; position++) {
      ids.push(await data.addPokemon(userId, position));
    }

    return ids;
  };

  const partyIds = async (userId = signedIn.userId) => {
    const party = await db
      .select({ id: pokemon.id, position: pokemon.partyPosition })
      .from(pokemon)
      .where(and(eq(pokemon.userId, userId), isNotNull(pokemon.partyPosition)))
      .orderBy(asc(pokemon.partyPosition));

    expect(party.map(({ position }) => position)).toEqual(
      party.map((_, index) => index + 1),
    );

    return party.map(({ id }) => id);
  };

  const sortedStatuses = (responses: { status: number }[]) =>
    responses.map(({ status }) => status).toSorted((a, b) => a - b);

  beforeAll(async () => {
    const created = await createApp();
    app = created.app;
    db = created.db;
  });

  beforeEach(async () => {
    signedIn = await signInAsNewUser(app!, db);
    data = await insertPartyData(db);
  });

  afterEach(async () => {
    await db.delete(users).where(eq(users.id, signedIn.userId));
    await data.deletePartyData();
  });

  afterAll(async () => {
    await app?.close();
  });

  it.each([
    ['get', '/party'],
    ['post', '/party/order'],
    ['post', `/party/pokemon/${crypto.randomUUID()}`],
    ['delete', `/party/pokemon/${crypto.randomUUID()}`],
    ['post', '/party/pokemon/swap'],
  ] as const)('requires a session to %s %s', async (method, path) => {
    await request(app!.getHttpServer())
      [method](path)
      .expect(HttpStatus.UNAUTHORIZED);
  });

  describe('GET /party', () => {
    it("lists the player's party in order", async () => {
      const second = await data.addPokemon(signedIn.userId, 2);
      const first = await data.addPokemon(signedIn.userId, 1, {
        isShiny: true,
        level: 36,
        boost: 14,
      });
      await addToBox();
      await fillParty(1, data.otherUserId);

      const { body } = await send('get').expect(HttpStatus.OK);

      expect(body.maxSize).toBe(6);
      expect(body.members).toEqual([
        {
          id: first,
          name: 'Shiny Partymon',
          gender: 'female',
          portrait: 'partymon-shiny.png',
          level: 36,
          boost: 14,
          types: ['fire', 'flying'],
        },
        expect.objectContaining({
          id: second,
          name: 'Partymon',
          portrait: 'partymon.png',
        }),
      ]);
    });
  });

  describe('POST /party/order', () => {
    it('saves the new order', async () => {
      const [first, second, third] = await fillParty(3);

      await reorder([third, first, second]).expect(HttpStatus.NO_CONTENT);

      expect(await partyIds()).toEqual([third, first, second]);
    });

    it('refuses a list that is not exactly the party', async () => {
      const [first, second] = await fillParty(2);
      const boxed = await addToBox();
      const [others] = await fillParty(1, data.otherUserId);

      for (const ids of [
        [second],
        [second, second],
        [second, first, boxed],
        [second, others],
      ]) {
        const { body } = await reorder(ids).expect(HttpStatus.CONFLICT);

        expect(body.message).toContain('Your party has changed');
      }

      expect(await partyIds()).toEqual([first, second]);
    });

    it.each([[[]], [['nope']], [Array(7).fill(crypto.randomUUID())]])(
      'refuses an invalid list: %j',
      async (ids) => {
        await reorder(ids).expect(HttpStatus.UNPROCESSABLE_ENTITY);
      },
    );
  });

  describe('POST /party/pokemon/:id', () => {
    it('adds the Pokémon to the end', async () => {
      const party = await fillParty(2);
      const joining = await addToBox();

      await add(joining).expect(HttpStatus.NO_CONTENT);

      expect(await partyIds()).toEqual([...party, joining]);
    });

    it('refuses a Pokémon when the party is full', async () => {
      const party = await fillParty(6);

      const { body } = await add(await addToBox()).expect(HttpStatus.CONFLICT);

      expect(body.message).toContain('Your party is full');
      expect(await partyIds()).toEqual(party);
    });

    it('refuses a Pokémon that is in the party or on trade hold', async () => {
      const [member] = await fillParty(1);
      const onHold = await addToBox({ isOnTradeHold: true });

      const inParty = await add(member).expect(HttpStatus.CONFLICT);
      const held = await add(onHold).expect(HttpStatus.CONFLICT);

      expect(inParty.body.message).toBe('Partymon is already in your party.');
      expect(held.body.message).toContain('Partymon is on trade hold.');
      expect(await partyIds()).toEqual([member]);
    });

    it("does not find another player's Pokémon or an invalid id", async () => {
      const others = await data.addPokemon(data.otherUserId, null);

      await add(others).expect(HttpStatus.NOT_FOUND);
      await add('nope').expect(HttpStatus.NOT_FOUND);
    });

    it('never goes over the limit when two are added at once', async () => {
      await fillParty(5);
      const joining = [await addToBox(), await addToBox()];

      const responses = await Promise.all(joining.map((id) => add(id)));

      expect(sortedStatuses(responses)).toEqual([204, 409]);
      expect(await partyIds()).toHaveLength(6);
    });
  });

  describe('DELETE /party/pokemon/:id', () => {
    it('sends the Pokémon to the Box and closes the gap', async () => {
      const [first, second, third] = await fillParty(3);
      const others = await fillParty(3, data.otherUserId);

      await remove(second).expect(HttpStatus.NO_CONTENT);

      expect(await partyIds()).toEqual([first, third]);
      expect(await partyIds(data.otherUserId)).toEqual(others);
    });

    it('keeps the last Pokémon', async () => {
      const party = await fillParty(1);

      const { body } = await remove(party[0]).expect(HttpStatus.CONFLICT);

      expect(body.message).toBe('Your party needs at least one Pokémon.');
      expect(await partyIds()).toEqual(party);
    });

    it('keeps one when the last two are removed at once', async () => {
      const party = await fillParty(2);

      const responses = await Promise.all(party.map((id) => remove(id)));

      expect(sortedStatuses(responses)).toEqual([204, 409]);
      expect(await partyIds()).toHaveLength(1);
    });

    it('refuses a Pokémon that is in the Box', async () => {
      await fillParty(2);

      const { body } = await remove(await addToBox()).expect(
        HttpStatus.CONFLICT,
      );

      expect(body.message).toBe('Partymon is not in your party.');
    });
  });

  describe('POST /party/pokemon/swap', () => {
    it('puts the Pokémon in the place of the other', async () => {
      const party = await fillParty(6);
      const joining = await addToBox();

      await swap(joining, party[2]).expect(HttpStatus.NO_CONTENT);

      expect(await partyIds()).toEqual(party.with(2, joining));
    });

    it('changes nothing when either Pokémon is in the wrong place', async () => {
      const party = await fillParty(2);
      const boxed = await addToBox();
      const onHold = await addToBox({ isOnTradeHold: true });
      const [others] = await fillParty(1, data.otherUserId);

      await swap(boxed, onHold).expect(HttpStatus.CONFLICT);
      await swap(party[0], party[1]).expect(HttpStatus.CONFLICT);
      await swap(onHold, party[0]).expect(HttpStatus.CONFLICT);
      await swap(boxed, others).expect(HttpStatus.NOT_FOUND);
      await swap(others, party[0]).expect(HttpStatus.NOT_FOUND);

      expect(await partyIds()).toEqual(party);
      expect(await partyIds(data.otherUserId)).toEqual([others]);
    });

    it('requires both Pokémon', async () => {
      const id = await addToBox();

      await swap(id, '').expect(HttpStatus.UNPROCESSABLE_ENTITY);
      await swap('', id).expect(HttpStatus.UNPROCESSABLE_ENTITY);
    });
  });
});
