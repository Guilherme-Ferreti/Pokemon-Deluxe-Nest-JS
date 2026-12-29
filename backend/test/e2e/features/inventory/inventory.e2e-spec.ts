import { HttpStatus, type INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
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
import { inventoryItems } from '../../../../src/database/schemas/inventory-items.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';
import { insertItems } from './inventory.data.js';

describe('Inventory (e2e)', () => {
  let app: INestApplication<Server> | undefined;
  let db: Database;
  let signedIn: { userId: string; cookie: string };
  let data: Awaited<ReturnType<typeof insertItems>>;

  const give = async (
    slug: string,
    quantity: number,
    userId = signedIn.userId,
  ) => {
    await db
      .insert(inventoryItems)
      .values({ userId, quantity, ...data.items.get(slug)! });
  };

  const getInventory = async () => {
    const { body } = await request(app!.getHttpServer())
      .get('/inventory')
      .set('Cookie', signedIn.cookie)
      .expect(HttpStatus.OK);

    return body;
  };

  const setXpShare = (isEnabled: unknown) =>
    request(app!.getHttpServer())
      .post('/inventory/xp-share')
      .set('Cookie', signedIn.cookie)
      .send({ isEnabled });

  beforeAll(async () => {
    const created = await createApp();
    app = created.app;
    db = created.db;
  });

  beforeEach(async () => {
    signedIn = await signInAsNewUser(app!, db);
    data = await insertItems(db);
  });

  afterEach(async () => {
    await db.delete(users).where(eq(users.id, signedIn.userId));
    await data.deleteItems();
  });

  afterAll(async () => {
    await app?.close();
  });

  it.each([
    ['get', '/inventory'],
    ['post', '/inventory/xp-share'],
  ] as const)('requires a session to %s %s', async (method, path) => {
    await request(app!.getHttpServer())
      [method](path)
      .expect(HttpStatus.UNAUTHORIZED);
  });

  describe('GET /inventory', () => {
    it('groups the items the player owns', async () => {
      await give('inventory-ultra-ball', 42);
      await give('inventory-stone', 2);
      await give('inventory-beam', 1);
      await give('boost-stone', 37);
      await give('xp-share', 1);

      expect(await getInventory()).toEqual({
        pokeballs: [
          {
            id: expect.any(String),
            slug: 'inventory-ultra-ball',
            name: 'Ultra Ball',
            sprite: null,
            description: 'A ball.',
            quantity: 42,
          },
        ],
        evolutionItems: [
          {
            id: expect.any(String),
            slug: 'inventory-stone',
            name: 'Fire Stone',
            sprite: 'fire-stone.png',
            description: 'Evolves Vulpix.',
            quantity: 2,
          },
        ],
        tms: [
          {
            id: expect.any(String),
            slug: 'inventory-beam',
            name: 'TM 399 A Beam',
            sprite: expect.stringContaining('/tm-ice.png'),
            description: 'Teaches A Beam, an Ice-type move with 90 power.',
            quantity: 1,
          },
        ],
        boostStones: [
          {
            id: expect.any(String),
            slug: 'boost-stone',
            name: 'Boost Stone',
            sprite: null,
            description: 'May raise a boost.',
            quantity: 37,
          },
        ],
        keyItems: [
          {
            id: expect.any(String),
            slug: 'xp-share',
            name: 'XP Share',
            sprite: 'xp-share.png',
            description: 'Shares XP.',
            quantity: 1,
          },
        ],
        isXpShareEnabled: false,
      });
    });

    it('sorts TMs by number and other items by name', async () => {
      await give('inventory-ultra-ball', 1);
      await give('inventory-great-ball', 1);
      await give('inventory-beam', 1);
      await give('inventory-quake', 1);

      const { pokeballs, tms } = await getInventory();
      const slugs = (items: { slug: string }[]) =>
        items.map(({ slug }) => slug);

      expect(slugs(pokeballs)).toEqual([
        'inventory-great-ball',
        'inventory-ultra-ball',
      ]);
      expect(slugs(tms)).toEqual(['inventory-quake', 'inventory-beam']);
    });

    it("leaves out used up items and other players' items", async () => {
      const [other] = await db
        .insert(users)
        .values({
          username: 'Other_Player',
          email: 'other-inventory@example.com',
          password: 'not-a-real-hash',
        })
        .returning({ id: users.id });

      await give('inventory-ultra-ball', 0);
      await give('inventory-great-ball', 5, other.id);

      const inventory = await getInventory();

      await db.delete(users).where(eq(users.id, other.id));

      expect(inventory).toEqual({
        pokeballs: [],
        evolutionItems: [],
        tms: [],
        boostStones: [],
        keyItems: [],
        isXpShareEnabled: false,
      });
    });
  });

  describe('POST /inventory/xp-share', () => {
    it('switches the XP Share on and off', async () => {
      await give('xp-share', 1);

      await setXpShare(true).expect(HttpStatus.NO_CONTENT);
      expect((await getInventory()).isXpShareEnabled).toBe(true);

      await setXpShare(false).expect(HttpStatus.NO_CONTENT);
      expect((await getInventory()).isXpShareEnabled).toBe(false);
    });

    it.each([
      ['never had', undefined],
      ['no longer has', 0],
    ])('refuses a player who %s the XP Share', async (_, quantity) => {
      if (quantity !== undefined) await give('xp-share', quantity);

      const { body } = await setXpShare(true).expect(HttpStatus.CONFLICT);

      expect(body.message).toBe("You don't have the XP Share.");
      expect((await getInventory()).isXpShareEnabled).toBe(false);
    });

    it('refuses anything but true or false', async () => {
      const { body } = await setXpShare('maybe').expect(
        HttpStatus.UNPROCESSABLE_ENTITY,
      );

      expect(body.message).toHaveProperty('isEnabled');
    });
  });
});
