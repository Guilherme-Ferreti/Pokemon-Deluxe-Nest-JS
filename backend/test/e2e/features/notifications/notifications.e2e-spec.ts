import { SessionService } from '@nestjs/authentication';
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
} from 'vitest';
import { NotificationKind } from '../../../../src/common/types/notification-kind.enum.js';
import {
  type NewNotification,
  notifications,
} from '../../../../src/database/schemas/notifications.schema.js';
import { tradeListings } from '../../../../src/database/schemas/trade-listings.schema.js';
import { tradeOffers } from '../../../../src/database/schemas/trade-offers.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { ExpireListingsService } from '../../../../src/features/trading/services/expire-listings.service.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';
import { insertBoxPokemonData } from '../box/box-pokemon.data.js';

type Player = { userId: string; cookie: string };

const MINUTE_IN_MS = 60 * 1000;

describe('Notifications (e2e)', () => {
  let app: INestApplication<Server> | undefined;
  let db: Database;
  let data: Awaited<ReturnType<typeof insertBoxPokemonData>>;
  let seller: Player;
  let offerer: Player;
  let offererUsername: string;

  const send = (
    player: Player,
    method: 'get' | 'post' | 'delete',
    path: string,
  ) => request(app!.getHttpServer())[method](path).set('Cookie', player.cookie);

  const list = async (player: Player) =>
    (await send(player, 'get', '/notifications').expect(HttpStatus.OK)).body;

  const countUnread = async (player: Player) =>
    (
      await send(player, 'get', '/notifications/unread-count').expect(
        HttpStatus.OK,
      )
    ).body.unreadCount;

  const add = (
    { userId }: Player,
    pokemonName: string,
    attributes: Partial<NewNotification> = {},
  ) =>
    db.insert(notifications).values({
      userId,
      data: {
        kind: NotificationKind.ListingExpired,
        listingId: crypto.randomUUID(),
        pokemonName,
        refund: 500,
      },
      ...attributes,
    });

  const addListing = async () => {
    const [{ id }] = await db
      .insert(tradeListings)
      .values({
        userId: seller.userId,
        pokemonId: await data.addPokemon(seller.userId, { isShiny: true }),
        fee: 1500,
        expiresAt: new Date(Date.now() + MINUTE_IN_MS),
      })
      .returning({ id: tradeListings.id });

    return id;
  };

  const makePastDue = (listingId: string) =>
    db
      .update(tradeListings)
      .set({ expiresAt: new Date(Date.now() - MINUTE_IN_MS) })
      .where(eq(tradeListings.id, listingId));

  const makeOffer = async (listingId: string, player = offerer) => {
    await send(player, 'post', `/trading/listings/${listingId}/offers`)
      .send({ pokemonIds: [await data.addPokemon(player.userId)], items: [] })
      .expect(HttpStatus.NO_CONTENT);

    const [{ id }] = await db
      .select({ id: tradeOffers.id })
      .from(tradeOffers)
      .where(
        and(
          eq(tradeOffers.listingId, listingId),
          eq(tradeOffers.userId, player.userId),
        ),
      );

    return id;
  };

  beforeAll(async () => {
    const created = await createApp();
    app = created.app;
    db = created.db;
  });

  beforeEach(async () => {
    seller = await signInAsNewUser(app!, db);
    data = await insertBoxPokemonData(db);

    const { cookie } = await app!.get(SessionService).create(data.otherUserId);
    offerer = { userId: data.otherUserId, cookie: cookie.split(';')[0] };

    const [{ username }] = await db
      .select({ username: users.username })
      .from(users)
      .where(eq(users.id, offerer.userId));
    offererUsername = username;
  });

  afterEach(async () => {
    await db.delete(users).where(eq(users.id, seller.userId));
    await data.deleteBoxPokemonData();
  });

  afterAll(async () => {
    await app?.close();
  });

  it.each([
    ['get', '/notifications'],
    ['get', '/notifications/unread-count'],
    ['post', '/notifications/read'],
  ] as const)('requires a session to %s %s', async (method, path) => {
    await request(app!.getHttpServer())
      [method](path)
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('tells the seller about an offer, and the offerer that it was accepted', async () => {
    const listingId = await addListing();
    const offerId = await makeOffer(listingId);

    expect(await list(seller)).toEqual({
      unreadCount: 1,
      notifications: [
        {
          id: expect.any(String),
          kind: 'offer-received',
          listingId,
          pokemonName: expect.stringMatching(/^Shiny /),
          playerUsername: offererUsername,
          createdAt: expect.any(String),
          isRead: false,
        },
      ],
    });
    expect(await countUnread(offerer)).toBe(0);

    await send(seller, 'post', `/trading/offers/${offerId}/accept`).expect(
      HttpStatus.NO_CONTENT,
    );

    expect((await list(offerer)).notifications).toMatchObject([
      { kind: 'offer-accepted', listingId, playerUsername: 'Signed_In' },
    ]);
    expect(await countUnread(seller)).toBe(1);
  });

  it('tells the offerer that the offer was declined', async () => {
    const listingId = await addListing();
    const offerId = await makeOffer(listingId);

    await send(seller, 'post', `/trading/offers/${offerId}/decline`).expect(
      HttpStatus.NO_CONTENT,
    );

    expect((await list(offerer)).notifications).toMatchObject([
      { kind: 'offer-declined', listingId, playerUsername: 'Signed_In' },
    ]);
  });

  it('tells the seller once that a listing expired', async () => {
    const listingId = await addListing();
    await makePastDue(listingId);

    await app!.get(ExpireListingsService).expireListings();
    await app!.get(ExpireListingsService).expireListings();

    expect((await list(seller)).notifications).toMatchObject([
      { kind: 'listing-expired', listingId, refund: 1500 },
    ]);
  });

  it.each([
    [
      'cancelled',
      (listingId: string) =>
        send(seller, 'delete', `/trading/listings/${listingId}`).expect(
          HttpStatus.NO_CONTENT,
        ),
    ],
    [
      'expired',
      async (listingId: string) => {
        await makePastDue(listingId);
        await app!.get(ExpireListingsService).expireListings();
      },
    ],
  ])(
    'tells who had an offer that the listing was %s',
    async (_, closeListing) => {
      const listingId = await addListing();
      await makeOffer(listingId);

      await closeListing(listingId);

      expect((await list(offerer)).notifications).toMatchObject([
        { kind: 'offer-returned', listingId, playerUsername: 'Signed_In' },
      ]);
    },
  );

  it('tells the other offerers when an offer is accepted', async () => {
    const [{ id }] = await db
      .insert(users)
      .values({
        username: 'Third_Player',
        email: 'third@notifications.test',
        password: 'not-a-real-hash',
      })
      .returning({ id: users.id });

    try {
      const { cookie } = await app!.get(SessionService).create(id);
      const third = { userId: id, cookie: cookie.split(';')[0] };
      const listingId = await addListing();
      const offerId = await makeOffer(listingId);
      await makeOffer(listingId, third);

      await send(seller, 'post', `/trading/offers/${offerId}/accept`).expect(
        HttpStatus.NO_CONTENT,
      );

      expect((await list(third)).notifications).toMatchObject([
        { kind: 'offer-returned', listingId },
      ]);
      expect((await list(offerer)).notifications).toMatchObject([
        { kind: 'offer-accepted', listingId },
      ]);
    } finally {
      await db.delete(users).where(eq(users.id, id));
    }
  });

  it('lists the latest 20, and counts every unread one', async () => {
    for (let index = 1; index <= 21; index++) {
      await add(seller, `Mon ${index}`, {
        createdAt: new Date(Date.now() + index * MINUTE_IN_MS),
      });
    }

    const body = await list(seller);

    expect(body.unreadCount).toBe(21);
    expect(body.notifications).toHaveLength(20);
    expect(body.notifications[0].pokemonName).toBe('Mon 21');
  });

  it("marks only the player's own as read", async () => {
    await add(seller, 'Mon');
    await add(offerer, 'Mon');

    await send(seller, 'post', '/notifications/read').expect(
      HttpStatus.NO_CONTENT,
    );

    expect(await list(seller)).toMatchObject({
      unreadCount: 0,
      notifications: [{ isRead: true }],
    });
    expect(await countUnread(offerer)).toBe(1);
  });
});
