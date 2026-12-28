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
  vi,
} from 'vitest';
import { InventoryItemType } from '../../../../src/common/types/inventory-item-type.enum.js';
import { inventoryItems } from '../../../../src/database/schemas/inventory-items.schema.js';
import { tmRotations } from '../../../../src/database/schemas/tm-rotations.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { EventsService } from '../../../../src/events/events.service.js';
import { MoneySpentEvent } from '../../../../src/features/economy/events/money-spent.event.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';
import { insertShopData } from './shop.data.js';

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const MONEY = 20_000;

type Item = { slug: string };

describe('Shop (e2e)', () => {
  let app: INestApplication<Server> | undefined;
  let db: Database;
  let signedIn: { userId: string; cookie: string };
  let data: Awaited<ReturnType<typeof insertShopData>>;

  const getShop = async () => {
    const { body } = await request(app!.getHttpServer())
      .get('/shop')
      .set('Cookie', signedIn.cookie)
      .expect(HttpStatus.OK);

    return body;
  };

  const slugs = (items: Item[]) =>
    items.map(({ slug }) => slug).filter((slug) => slug.startsWith('shop-'));

  const post = (body: object) =>
    request(app!.getHttpServer())
      .post('/shop/buy')
      .set('Cookie', signedIn.cookie)
      .send(body);

  const buy = (itemType: string, slug: string, quantity = 1) =>
    post({ itemType, itemId: data.ids.get(slug), quantity });

  const setRotation = async (tms: string[], daysAgo = 0) => {
    const date = new Date(Date.now() - daysAgo * DAY_IN_MS);

    await db.insert(tmRotations).values({
      date: date.toISOString().slice(0, 10),
      moveIds: tms.map((slug) => data.ids.get(slug)!),
    });
  };

  const give = async (slug: string, quantity: number) => {
    await db.insert(inventoryItems).values({
      userId: signedIn.userId,
      itemType: InventoryItemType.Pokeball,
      itemId: data.ids.get(slug)!,
      quantity,
    });
  };

  const moneyLeft = async () => {
    const [user] = await db
      .select({ money: users.money })
      .from(users)
      .where(eq(users.id, signedIn.userId));

    return user.money;
  };

  const ownedItems = () =>
    db
      .select({
        itemType: inventoryItems.itemType,
        itemId: inventoryItems.itemId,
        quantity: inventoryItems.quantity,
      })
      .from(inventoryItems)
      .where(eq(inventoryItems.userId, signedIn.userId));

  beforeAll(async () => {
    const created = await createApp();
    app = created.app;
    db = created.db;
  });

  beforeEach(async () => {
    signedIn = await signInAsNewUser(app!, db);
    data = await insertShopData(db);

    await db
      .update(users)
      .set({ money: MONEY })
      .where(eq(users.id, signedIn.userId));
  });

  afterEach(async () => {
    await db.delete(users).where(eq(users.id, signedIn.userId));
    await data.deleteShopData();
  });

  afterAll(async () => {
    await app?.close();
  });

  it.each([
    ['get', '/shop'],
    ['post', '/shop/buy'],
  ] as const)('requires a session to %s %s', async (method, path) => {
    await request(app!.getHttpServer())
      [method](path)
      .expect(HttpStatus.UNAUTHORIZED);
  });

  describe('GET /shop', () => {
    it('describes the items and how many the player owns', async () => {
      await setRotation(['shop-tm-801']);
      await give('shop-ultra-ball', 42);

      const shop = await getShop();

      expect(shop.pokeballs).toContainEqual({
        id: data.ids.get('shop-ultra-ball'),
        itemType: 'pokeball',
        slug: 'shop-ultra-ball',
        name: 'Ultra Ball',
        sprite: null,
        description: 'About Ultra Ball.',
        price: 1200,
        ownedQuantity: 42,
      });
      expect(shop.evolutionItems).toContainEqual({
        id: data.ids.get('shop-fire-stone'),
        itemType: 'evolution-item',
        slug: 'shop-fire-stone',
        name: 'Fire Stone',
        sprite: 'fire-stone.png',
        description: 'Evolves Vulpix.',
        price: 3000,
        ownedQuantity: 0,
      });
      expect(shop.tms).toEqual([
        {
          id: data.ids.get('shop-tm-801'),
          itemType: 'tm',
          slug: 'shop-tm-801',
          name: 'TM 801 Shop Move 801',
          sprite: expect.stringContaining('/tm-ice.png'),
          type: 'ice',
          power: 90,
          price: 10_000,
          ownedQuantity: 0,
        },
      ]);
      expect(shop).toMatchObject({
        maxStack: 9999,
        confirmPurchaseOver: 10_000,
      });
    });

    it('sorts by price then name, without the items that are not sold', async () => {
      const { pokeballs, evolutionItems } = await getShop();

      expect(slugs(pokeballs)).toEqual([
        'shop-dusk-ball',
        'shop-net-ball',
        'shop-ultra-ball',
      ]);
      expect(slugs(evolutionItems)).toEqual(['shop-fire-stone']);
    });

    it("lists only today's TMs, sorted by number", async () => {
      await setRotation(['shop-tm-801'], 1);
      await setRotation(['shop-tm-805', 'shop-tm-803']);

      expect(slugs((await getShop()).tms)).toEqual([
        'shop-tm-803',
        'shop-tm-805',
      ]);
    });

    it('picks 10 TMs that can be sold for the whole day', async () => {
      await setRotation(['shop-tm-801'], 1);

      const [first, second] = await Promise.all([getShop(), getShop()]);
      const picked = first.tms.map(({ slug }: Item) => slug);

      expect(new Set(picked).size).toBe(10);
      expect(picked).not.toContain('shop-tm-901');
      expect(picked).not.toContain('shop-tm-902');
      expect(second.tms).toEqual(first.tms);
      expect((await getShop()).tms).toEqual(first.tms);
    });
  });

  describe('POST /shop/buy', () => {
    it.each([
      ['pokeball', 'shop-ultra-ball', 10, 8000],
      ['evolution-item', 'shop-fire-stone', 2, 14_000],
      ['tm', 'shop-tm-801', 1, 10_000],
    ])('buys a %s', async (itemType, slug, quantity, money) => {
      await setRotation(['shop-tm-801']);

      const { body } = await buy(itemType, slug, quantity).expect(
        HttpStatus.OK,
      );

      expect(body).toEqual({ money });
      expect(await moneyLeft()).toBe(money);
      expect(await ownedItems()).toEqual([
        { itemType, itemId: data.ids.get(slug), quantity },
      ]);
    });

    it('adds to the items the player already has', async () => {
      const emit = vi.spyOn(app!.get(EventsService), 'emit');
      await give('shop-ultra-ball', 2);

      await buy('pokeball', 'shop-ultra-ball', 3).expect(HttpStatus.OK);

      expect(emit).toHaveBeenCalledWith(
        new MoneySpentEvent(signedIn.userId, 3600),
      );

      expect(await ownedItems()).toMatchObject([{ quantity: 5 }]);
    });

    it.each([
      ['a ball', 'pokeball', 'shop-master-ball', 'sold in the Shop'],
      ['a stone', 'evolution-item', 'shop-gengarite', 'sold in the Shop'],
      ['an item of another type', 'pokeball', 'shop-fire-stone', 'sold in the'],
      ["yesterday's TM", 'tm', 'shop-tm-802', 'for sale today'],
    ])(
      'refuses %s that is not for sale',
      async (_, itemType, slug, message) => {
        await setRotation(['shop-tm-802'], 1);
        await setRotation(['shop-tm-801']);

        const { body } = await buy(itemType, slug).expect(HttpStatus.CONFLICT);

        expect(body.message).toContain(message);
        expect(await moneyLeft()).toBe(MONEY);
        expect(await ownedItems()).toEqual([]);
      },
    );

    it('refuses what the player cannot afford', async () => {
      const { body } = await buy('pokeball', 'shop-ultra-ball', 17).expect(
        HttpStatus.CONFLICT,
      );

      expect(body.message).toBe('You need ₽ 20,400 to do this.');
      expect(await moneyLeft()).toBe(MONEY);
      expect(await ownedItems()).toEqual([]);
    });

    it('takes no money when the stack has no room', async () => {
      await give('shop-ultra-ball', 9998);

      await buy('pokeball', 'shop-ultra-ball', 2).expect(HttpStatus.CONFLICT);

      expect(await moneyLeft()).toBe(MONEY);
      expect(await ownedItems()).toMatchObject([{ quantity: 9998 }]);
    });

    it('never spends more than the player has when sent twice at once', async () => {
      const responses = await Promise.all([
        buy('pokeball', 'shop-ultra-ball', 10),
        buy('pokeball', 'shop-ultra-ball', 10),
      ]);

      const refused = responses.filter(
        ({ status }) => status === Number(HttpStatus.CONFLICT),
      );

      expect(refused).toHaveLength(1);
      expect(await moneyLeft()).toBe(8000);
      expect(await ownedItems()).toMatchObject([{ quantity: 10 }]);
    });

    it.each([
      ['itemType', { itemType: 'special-item' }],
      ['itemId', { itemId: 'nope' }],
      ['quantity', { quantity: 0 }],
      ['quantity', { quantity: 1.5 }],
      ['quantity', { quantity: 10_000 }],
    ])('refuses an invalid %s: %o', async (field, input) => {
      const { body } = await post({
        itemType: 'pokeball',
        itemId: data.ids.get('shop-ultra-ball'),
        quantity: 1,
        ...input,
      }).expect(HttpStatus.UNPROCESSABLE_ENTITY);

      expect(Object.keys(body.message)).toEqual([field]);
      expect(await ownedItems()).toEqual([]);
    });
  });
});
