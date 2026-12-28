import { SessionService } from '@nestjs/authentication';
import { HttpStatus, type INestApplication } from '@nestjs/common';
import { and, asc, eq, isNotNull } from 'drizzle-orm';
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
  vi,
} from 'vitest';
import { InventoryItemType } from '../../../../src/common/types/inventory-item-type.enum.js';
import { SpecialItemCategory } from '../../../../src/common/types/special-item-category.enum.js';
import gameConfig from '../../../../src/config/game.config.js';
import { inventoryItems } from '../../../../src/database/schemas/inventory-items.schema.js';
import { pokemon } from '../../../../src/database/schemas/pokemon.schema.js';
import { specialItems } from '../../../../src/database/schemas/special-items.schema.js';
import { tradeListings } from '../../../../src/database/schemas/trade-listings.schema.js';
import { tradeOffers } from '../../../../src/database/schemas/trade-offers.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { TradingExpireListingsService } from '../../../../src/features/trading/services/trading-expire-listings.service.js';
import { EventsService } from '../../../../src/events/events.service.js';
import { MoneySpentEvent } from '../../../../src/features/economy/events/money-spent.event.js';
import { TradeCompletedEvent } from '../../../../src/features/trading/events/trade-completed.event.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';
import { insertBoxPokemonData } from '../box/box-pokemon.data.js';

interface Player {
  userId: string;
  cookie: string;
}

const { maxBoxSize } = gameConfig().user;

describe('Trading (e2e)', () => {
  let app: INestApplication<Server> | undefined;
  let db: Database;
  let data: Awaited<ReturnType<typeof insertBoxPokemonData>>;
  let seller: Player;
  let offerer: Player;
  let thirdPlayer: Player;

  const send = (
    player: Player,
    method: 'get' | 'post' | 'delete',
    path: string,
    body?: object,
  ) =>
    request(app!.getHttpServer())
      [method](`/trading${path}`)
      .set('Cookie', player.cookie)
      .send(body);

  const signIn = async (userId: string): Promise<Player> => {
    const { cookie } = await app!.get(SessionService).create(userId);

    return { userId, cookie: cookie.split(';')[0] };
  };

  const addUser = async (name: string) => {
    const [user] = await db
      .insert(users)
      .values({
        name,
        email: `${name.toLowerCase().replace(' ', '-')}@example.com`,
        password: 'not-a-real-hash',
      })
      .returning({ id: users.id });

    return signIn(user.id);
  };

  const list = async (
    pokemonId: string,
    lookingFor?: string,
    player = seller,
  ) => {
    const { body } = await send(player, 'post', '/listings', {
      pokemonId,
      lookingFor,
    }).expect(HttpStatus.CREATED);

    return body.id as string;
  };

  const listNew = async (attributes = {}) => {
    const pokemonId = await data.addPokemon(seller.userId, attributes);

    return { pokemonId, listingId: await list(pokemonId) };
  };

  const offer = (
    listingId: string,
    { pokemonIds = [] as string[], items = [] as object[] },
    player = offerer,
  ) =>
    send(player, 'post', `/listings/${listingId}/offers`, {
      pokemonIds,
      items,
    });

  const stones = (quantity: number) => ({ ...data.items.boostStone, quantity });

  const offerIdOf = async ({ userId }: Player) => {
    const [found] = await db
      .select({ id: tradeOffers.id })
      .from(tradeOffers)
      .where(eq(tradeOffers.userId, userId));

    return found.id;
  };

  const offerNew = async (listingId: string, player = offerer) => {
    const pokemonId = await data.addPokemon(player.userId);

    await offer(listingId, { pokemonIds: [pokemonId] }, player).expect(
      HttpStatus.NO_CONTENT,
    );

    return { pokemonId, offerId: await offerIdOf(player) };
  };

  const findPokemon = async (id: string) => {
    const [found] = await db
      .select({
        userId: pokemon.userId,
        isOnTradeHold: pokemon.isOnTradeHold,
        inParty: pokemon.inParty,
        partyPosition: pokemon.partyPosition,
      })
      .from(pokemon)
      .where(eq(pokemon.id, id));

    return found;
  };

  const listingStatus = async (id: string) => {
    const [found] = await db
      .select({ status: tradeListings.status })
      .from(tradeListings)
      .where(eq(tradeListings.id, id));

    return found.status;
  };

  const offerStatus = async (id: string) => {
    const [found] = await db
      .select({ status: tradeOffers.status })
      .from(tradeOffers)
      .where(eq(tradeOffers.id, id));

    return found.status;
  };

  const setMoney = (money: number) =>
    db.update(users).set({ money }).where(eq(users.id, seller.userId));

  const moneyOf = async ({ userId }: Player) => {
    const [found] = await db
      .select({ money: users.money })
      .from(users)
      .where(eq(users.id, userId));

    return found.money;
  };

  const partyOf = async ({ userId }: Player) => {
    const members = await db
      .select({ id: pokemon.id, position: pokemon.partyPosition })
      .from(pokemon)
      .where(and(eq(pokemon.userId, userId), isNotNull(pokemon.partyPosition)))
      .orderBy(asc(pokemon.partyPosition));

    expect(members.map(({ position }) => position)).toEqual(
      members.map((_, index) => index + 1),
    );

    return members.map(({ id }) => id);
  };

  const makePastDue = (id: string) =>
    db
      .update(tradeListings)
      .set({ expiresAt: new Date(Date.now() - 1000) })
      .where(eq(tradeListings.id, id));

  const fillBox = async ({ userId }: Player, amount: number) => {
    const id = await data.addPokemon(userId);
    const [{ speciesId, pokeballId, gender, caughtAt }] = await db
      .select()
      .from(pokemon)
      .where(eq(pokemon.id, id));

    await db.insert(pokemon).values(
      Array.from({ length: amount - 1 }, () => ({
        userId,
        speciesId,
        pokeballId,
        gender,
        caughtAt,
      })),
    );
  };

  beforeAll(async () => {
    const created = await createApp();
    app = created.app;
    db = created.db;
  });

  beforeEach(async () => {
    seller = await signInAsNewUser(app!, db);
    data = await insertBoxPokemonData(db);
    offerer = await signIn(data.otherUserId);
    thirdPlayer = await addUser('Third Player');

    await setMoney(2000);
  });

  afterEach(async () => {
    await db.delete(users).where(eq(users.id, seller.userId));
    await db.delete(users).where(eq(users.id, thirdPlayer.userId));
    await data.deleteBoxPokemonData();
  });

  afterAll(async () => {
    await app?.close();
  });

  const anyId = crypto.randomUUID();

  it.each([
    ['get', '/rules'],
    ['get', '/mine'],
    ['get', '/recent-trades'],
    ['get', '/tradeable-pokemon'],
    ['get', '/tradeable-items'],
    ['get', '/listings'],
    ['post', '/listings'],
    ['get', `/listings/${anyId}`],
    ['delete', `/listings/${anyId}`],
    ['post', `/listings/${anyId}/offers`],
    ['post', `/offers/${anyId}/accept`],
    ['post', `/offers/${anyId}/decline`],
    ['delete', `/offers/${anyId}`],
  ] as const)('requires a session to %s %s', async (method, path) => {
    await request(app!.getHttpServer())
      [method](`/trading${path}`)
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it.each([
    ['get', `/listings/${anyId}`],
    ['get', '/listings/not-an-id'],
    ['delete', `/listings/${anyId}`],
    ['post', `/offers/${anyId}/accept`],
    ['post', `/offers/${anyId}/decline`],
    ['delete', `/offers/${anyId}`],
  ] as const)('responds with 404 to %s %s', async (method, path) => {
    await send(seller, method, path).expect(HttpStatus.NOT_FOUND);
  });

  it('has the rules of trading', async () => {
    const { body } = await send(seller, 'get', '/rules').expect(HttpStatus.OK);

    expect(body).toEqual({
      listingFee: 500,
      listingDays: 7,
      lookingForMaxLength: 200,
      maxOfferPokemon: 6,
      maxOfferItems: 10,
    });
  });

  describe('POST /trading/listings', () => {
    it('charges the fee and puts the Pokémon on hold', async () => {
      const emit = vi.spyOn(app!.get(EventsService), 'emit');
      const id = await data.addPokemon(seller.userId);

      const { body } = await send(seller, 'post', '/listings', {
        pokemonId: id,
        lookingFor: '  Any starter  ',
      }).expect(HttpStatus.CREATED);

      expect(body).toEqual({ id: expect.any(String), money: 1500 });
      expect(emit).toHaveBeenCalledWith(
        new MoneySpentEvent(seller.userId, 500),
      );
      expect(await moneyOf(seller)).toBe(1500);
      expect(await findPokemon(id)).toMatchObject({ isOnTradeHold: true });

      const { body: listing } = await send(
        seller,
        'get',
        `/listings/${body.id}`,
      );

      expect(listing).toMatchObject({
        status: 'open',
        lookingFor: 'Any starter',
        fee: 500,
      });
    });

    it('takes a party member out of the party', async () => {
      const [first, second, third] = [
        await data.addPokemon(seller.userId, {
          inParty: true,
          partyPosition: 1,
        }),
        await data.addPokemon(seller.userId, {
          inParty: true,
          partyPosition: 2,
        }),
        await data.addPokemon(seller.userId, {
          inParty: true,
          partyPosition: 3,
        }),
      ];

      await list(second);

      expect(await partyOf(seller)).toEqual([first, third]);
    });

    it('refuses the last party member', async () => {
      const pokemonId = await data.addPokemon(seller.userId, {
        inParty: true,
        partyPosition: 1,
      });

      await send(seller, 'post', '/listings', { pokemonId }).expect(
        HttpStatus.CONFLICT,
      );
      expect(await partyOf(seller)).toEqual([pokemonId]);
      expect(await moneyOf(seller)).toBe(2000);
    });

    it.each([{ isLocked: true }, { isOnTradeHold: true }])(
      'refuses a Pokémon with %o',
      async (attributes) => {
        const pokemonId = await data.addPokemon(seller.userId, attributes);

        await send(seller, 'post', '/listings', { pokemonId }).expect(
          HttpStatus.CONFLICT,
        );
      },
    );

    it('refuses who cannot pay the fee, and leaves the Pokémon free', async () => {
      const pokemonId = await data.addPokemon(seller.userId);
      await setMoney(499);

      await send(seller, 'post', '/listings', { pokemonId }).expect(
        HttpStatus.CONFLICT,
      );
      expect(await findPokemon(pokemonId)).toMatchObject({
        isOnTradeHold: false,
      });
    });

    it("does not find someone else's Pokémon", async () => {
      const pokemonId = await data.addPokemon(offerer.userId);

      await send(seller, 'post', '/listings', { pokemonId }).expect(
        HttpStatus.NOT_FOUND,
      );
    });

    it('lists a Pokémon only once when asked twice at the same time', async () => {
      const pokemonId = await data.addPokemon(seller.userId);
      const responses = await Promise.all(
        [1, 2].map(() => send(seller, 'post', '/listings', { pokemonId })),
      );

      expect(
        responses.map(({ status }) => status).toSorted((a, b) => a - b),
      ).toEqual([HttpStatus.CREATED, HttpStatus.CONFLICT]);
      expect(await moneyOf(seller)).toBe(1500);
    });
  });

  describe('GET /trading/listings', () => {
    const search = async (query = '') => {
      const { body } = await send(offerer, 'get', `/listings${query}`).expect(
        HttpStatus.OK,
      );

      return body;
    };

    const foundIds = async (query: string) =>
      (await search(query)).data.map(({ id }: { id: string }) => id);

    it('lists the newest first, with what is needed for a card', async () => {
      const older = await listNew();
      const pokemonId = await data.addPokemon(
        seller.userId,
        { isShiny: true, level: 40, boost: 10, originalUserId: offerer.userId },
        { Bravo: 1, Alpha: 2, Delta: null },
      );
      const newer = await list(pokemonId);
      await offerNew(newer);

      const { total, data: listings } = await search();

      expect(total).toBe(2);
      expect(listings[1].id).toBe(older.listingId);
      expect(listings[0]).toMatchObject({
        id: newer,
        sellerId: seller.userId,
        sellerName: 'Signed In',
        pendingOfferCount: 1,
        pokemon: {
          id: pokemonId,
          name: 'Shiny Viewmon',
          portrait: 'viewmon-shiny.png',
          level: 40,
          boost: 10,
          types: ['fire'],
          stats: {
            hp: expect.any(Number),
            attack: expect.any(Number),
            damageTaken: expect.any(Number),
          },
          originalTrainerName: 'Other Viewer',
          activeMoves: [{ name: 'Bravo' }, { name: 'Alpha' }],
          knownMoves: [{ name: 'Alpha' }, { name: 'Bravo' }, { name: 'Delta' }],
        },
      });
    });

    it('filters the listings', async () => {
      const plain = await listNew({ level: 5 });
      const strong = await listNew({ level: 60, boost: 30, isShiny: true });

      expect(await foundIds('?minLevel=50')).toEqual([strong.listingId]);
      expect(await foundIds('?minBoost=30')).toEqual([strong.listingId]);
      expect(await foundIds('?isShiny=1')).toEqual([strong.listingId]);
      expect(await foundIds('?search=viewm&types=fire')).toEqual([
        strong.listingId,
        plain.listingId,
      ]);
      expect(await foundIds('?types=fire,water')).toEqual([]);
      expect(await foundIds('?search=nothing')).toEqual([]);
    });

    it('leaves out closed and past due listings', async () => {
      const cancelled = await listNew();
      const pastDue = await listNew();
      await send(seller, 'delete', `/listings/${cancelled.listingId}`);
      await makePastDue(pastDue.listingId);

      expect((await search()).data).toEqual([]);
    });
  });

  describe('POST /trading/listings/:listingId/offers', () => {
    it('sets the Pokémon and items aside', async () => {
      const { listingId } = await listNew();
      const [member, leaving, boxed] = [
        await data.addPokemon(offerer.userId, {
          inParty: true,
          partyPosition: 2,
        }),
        await data.addPokemon(offerer.userId, {
          inParty: true,
          partyPosition: 1,
        }),
        await data.addPokemon(offerer.userId),
      ];
      await data.give(offerer.userId, data.items.boostStone, 10);

      await offer(listingId, {
        pokemonIds: [leaving, boxed],
        items: [stones(4)],
      }).expect(HttpStatus.NO_CONTENT);

      expect(await partyOf(offerer)).toEqual([member]);
      expect(await findPokemon(leaving)).toMatchObject({ isOnTradeHold: true });
      expect(await findPokemon(boxed)).toMatchObject({ isOnTradeHold: true });
      expect(await data.countItem(offerer.userId, data.items.boostStone)).toBe(
        6,
      );
    });

    it('refuses an offer with the whole party', async () => {
      const { listingId } = await listNew();
      const party = [
        await data.addPokemon(offerer.userId, {
          inParty: true,
          partyPosition: 1,
        }),
        await data.addPokemon(offerer.userId, {
          inParty: true,
          partyPosition: 2,
        }),
      ];

      await offer(listingId, { pokemonIds: party }).expect(HttpStatus.CONFLICT);
      expect(await partyOf(offerer)).toEqual(party);
    });

    it('changes nothing when the items are not owned', async () => {
      const { listingId } = await listNew();
      const pokemonId = await data.addPokemon(offerer.userId);
      await data.give(offerer.userId, data.items.boostStone, 3);

      await offer(listingId, {
        pokemonIds: [pokemonId],
        items: [stones(4)],
      }).expect(HttpStatus.CONFLICT);

      expect(await findPokemon(pokemonId)).toMatchObject({
        isOnTradeHold: false,
      });
      expect(await data.countItem(offerer.userId, data.items.boostStone)).toBe(
        3,
      );
    });

    it('refuses key items', async () => {
      const { listingId } = await listNew();
      const [keyItem] = await db
        .insert(specialItems)
        .values({
          slug: 'trade-key',
          name: 'Trade Key',
          description: 'A key.',
          category: SpecialItemCategory.KeyItem,
        })
        .returning({ id: specialItems.id });

      try {
        const item = {
          itemType: InventoryItemType.SpecialItem,
          itemId: keyItem.id,
        };
        await data.give(offerer.userId, item, 1);

        await offer(listingId, { items: [{ ...item, quantity: 1 }] }).expect(
          HttpStatus.CONFLICT,
        );

        const { body } = await send(offerer, 'get', '/tradeable-items');
        expect(body).toEqual([]);
      } finally {
        await db
          .delete(inventoryItems)
          .where(eq(inventoryItems.itemId, keyItem.id));
        await db.delete(specialItems).where(eq(specialItems.id, keyItem.id));
      }
    });

    it('refuses an empty offer', async () => {
      const { listingId } = await listNew();

      await offer(listingId, {}).expect(HttpStatus.UNPROCESSABLE_ENTITY);
    });

    it('refuses offers on own, closed and past due listings', async () => {
      const { listingId } = await listNew();
      const own = await data.addPokemon(seller.userId);
      const pokemonId = await data.addPokemon(offerer.userId);

      await offer(listingId, { pokemonIds: [own] }, seller).expect(
        HttpStatus.CONFLICT,
      );

      await makePastDue(listingId);
      await offer(listingId, { pokemonIds: [pokemonId] }).expect(
        HttpStatus.CONFLICT,
      );
    });

    it('allows one pending offer per player', async () => {
      const { listingId } = await listNew();
      const { offerId } = await offerNew(listingId);
      const pokemonId = await data.addPokemon(offerer.userId);

      await offer(listingId, { pokemonIds: [pokemonId] }).expect(
        HttpStatus.CONFLICT,
      );

      await send(offerer, 'delete', `/offers/${offerId}`).expect(
        HttpStatus.NO_CONTENT,
      );
      await offer(listingId, { pokemonIds: [pokemonId] }).expect(
        HttpStatus.NO_CONTENT,
      );
    });
  });

  describe('GET /trading/listings/:listingId', () => {
    const view = async (player: Player, listingId: string) => {
      const { body } = await send(
        player,
        'get',
        `/listings/${listingId}`,
      ).expect(HttpStatus.OK);

      return body;
    };

    it('shows each player only the offers they can see', async () => {
      const { listingId } = await listNew();
      const { pokemonId, offerId } = await offerNew(listingId);

      expect(await view(seller, listingId)).toMatchObject({
        isSeller: true,
        canMakeOffer: false,
        pendingOfferCount: 1,
        offers: [
          {
            id: offerId,
            isOwn: false,
            offererId: offerer.userId,
            offererName: 'Other Viewer',
            pokemon: [{ id: pokemonId, name: 'Viewmon' }],
            items: [],
          },
        ],
      });
      expect(await view(offerer, listingId)).toMatchObject({
        canMakeOffer: false,
        offers: [{ id: offerId, isOwn: true }],
      });
      expect(await view(thirdPlayer, listingId)).toMatchObject({
        isSeller: false,
        canMakeOffer: true,
        pendingOfferCount: 1,
        offers: [],
      });
    });
  });

  describe('POST /trading/offers/:offerId/accept', () => {
    it('swaps the Pokémon and items, and declines the other offers', async () => {
      const emit = vi.spyOn(app!.get(EventsService), 'emit');
      const { listingId, pokemonId: listed } = await listNew();
      const offered = await data.addPokemon(offerer.userId);
      await data.give(offerer.userId, data.items.boostStone, 10);
      await data.give(offerer.userId, data.items.tm('Alpha'), 1);
      await data.give(seller.userId, data.items.boostStone, 1);
      await offer(listingId, {
        pokemonIds: [offered],
        items: [stones(4), { ...data.items.tm('Alpha'), quantity: 1 }],
      }).expect(HttpStatus.NO_CONTENT);
      const accepted = await offerIdOf(offerer);
      const other = await offerNew(listingId, thirdPlayer);

      await send(seller, 'post', `/offers/${accepted}/accept`).expect(
        HttpStatus.NO_CONTENT,
      );

      expect(emit).toHaveBeenCalledWith(
        new TradeCompletedEvent(seller.userId, offerer.userId, listingId),
      );

      expect(await findPokemon(listed)).toMatchObject({
        userId: offerer.userId,
        isOnTradeHold: false,
        inParty: false,
      });
      expect(await findPokemon(offered)).toMatchObject({
        userId: seller.userId,
        isOnTradeHold: false,
      });
      expect(await data.countItem(seller.userId, data.items.boostStone)).toBe(
        5,
      );
      expect(await data.countItem(seller.userId, data.items.tm('Alpha'))).toBe(
        1,
      );
      expect(await data.countItem(offerer.userId, data.items.boostStone)).toBe(
        6,
      );
      expect(await listingStatus(listingId)).toBe('traded');
      expect(await offerStatus(accepted)).toBe('accepted');
      expect(await offerStatus(other.offerId)).toBe('declined');
      expect(await findPokemon(other.pokemonId)).toMatchObject({
        userId: thirdPlayer.userId,
        isOnTradeHold: false,
      });

      const { body: trade } = await send(
        thirdPlayer,
        'get',
        `/listings/${listingId}`,
      );
      expect(trade).toMatchObject({
        status: 'traded',
        tradedToId: offerer.userId,
        tradedTo: 'Other Viewer',
        canMakeOffer: false,
        offers: [{ id: accepted, status: 'accepted' }],
      });

      const { body: recent } = await send(seller, 'get', '/recent-trades');
      expect(recent).toEqual([
        {
          id: listingId,
          tradedAt: expect.any(String),
          sellerId: seller.userId,
          sellerName: 'Signed In',
          buyerId: offerer.userId,
          buyerName: 'Other Viewer',
          pokemon: expect.objectContaining({ name: 'Viewmon' }),
          offered: {
            pokemon: [expect.objectContaining({ name: 'Viewmon' })],
            items: expect.arrayContaining([
              expect.objectContaining({ name: 'Boost Stone', quantity: 4 }),
              expect.objectContaining({ quantity: 1 }),
            ]),
          },
        },
      ]);
    });

    it('is only for the seller', async () => {
      const { listingId } = await listNew();
      const { offerId } = await offerNew(listingId);

      for (const player of [offerer, thirdPlayer]) {
        await send(player, 'post', `/offers/${offerId}/accept`).expect(
          HttpStatus.NOT_FOUND,
        );
      }
    });

    it('accepts one offer when two are accepted at the same time', async () => {
      const { listingId } = await listNew();
      const first = await offerNew(listingId);
      const second = await offerNew(listingId, thirdPlayer);

      const responses = await Promise.all(
        [first, second].map(({ offerId }) =>
          send(seller, 'post', `/offers/${offerId}/accept`),
        ),
      );

      expect(
        responses.map(({ status }) => status).toSorted((a, b) => a - b),
      ).toEqual([HttpStatus.NO_CONTENT, HttpStatus.CONFLICT]);
    });

    it('accepts at the same time two offers that return items to each seller', async () => {
      const fourthPlayer = await addUser('Fourth Player');
      const players = [seller, offerer, thirdPlayer, fourthPlayer];

      try {
        for (const { userId } of players) {
          await db
            .update(users)
            .set({ money: 5000 })
            .where(eq(users.id, userId));
          await data.give(userId, data.items.boostStone, 100);
        }

        for (let round = 0; round < 8; round++) {
          const trades = [
            { owner: seller, buyer: thirdPlayer, declined: offerer },
            { owner: offerer, buyer: fourthPlayer, declined: seller },
          ];
          const accepts: (() => Promise<{ status: number }>)[] = [];

          for (const { owner, buyer, declined } of trades) {
            const pokemonId = await data.addPokemon(owner.userId);
            const listingId = await list(pokemonId, undefined, owner);
            await offer(listingId, { items: [stones(1)] }, buyer);
            await offer(listingId, { items: [stones(1)] }, declined);
            const [{ id }] = await db
              .select({ id: tradeOffers.id })
              .from(tradeOffers)
              .where(
                and(
                  eq(tradeOffers.listingId, listingId),
                  eq(tradeOffers.userId, buyer.userId),
                ),
              );
            accepts.push(async () =>
              send(owner, 'post', `/offers/${id}/accept`),
            );
          }

          const responses = await Promise.all(accepts.map((run) => run()));

          expect(responses.map(({ status }) => status)).toEqual([
            HttpStatus.NO_CONTENT,
            HttpStatus.NO_CONTENT,
          ]);
        }

        expect(await data.countItem(seller.userId, data.items.boostStone)).toBe(
          108,
        );
        expect(
          await data.countItem(offerer.userId, data.items.boostStone),
        ).toBe(108);
      } finally {
        await db.delete(users).where(eq(users.id, fourthPlayer.userId));
      }
    });

    it('refuses an offer that no longer is pending', async () => {
      const { listingId } = await listNew();
      const { offerId } = await offerNew(listingId);
      await send(offerer, 'delete', `/offers/${offerId}`);

      await send(seller, 'post', `/offers/${offerId}/accept`).expect(
        HttpStatus.CONFLICT,
      );
    });

    it("refuses when the seller's Box can't hold the Pokémon", async () => {
      const { listingId } = await listNew();
      const pokemonIds = [
        await data.addPokemon(offerer.userId),
        await data.addPokemon(offerer.userId),
      ];
      await offer(listingId, { pokemonIds });
      const offerId = await offerIdOf(offerer);
      await fillBox(seller, maxBoxSize - 1);

      const { body } = await send(
        seller,
        'post',
        `/offers/${offerId}/accept`,
      ).expect(HttpStatus.CONFLICT);

      expect(body.message).toMatch(/^Your Box is full/);
    });

    it("refuses when the offerer's Box can't hold the Pokémon", async () => {
      const { listingId } = await listNew();
      await data.give(offerer.userId, data.items.boostStone, 5);
      await offer(listingId, { items: [stones(5)] });
      const offerId = await offerIdOf(offerer);
      await fillBox(offerer, maxBoxSize);

      const { body } = await send(
        seller,
        'post',
        `/offers/${offerId}/accept`,
      ).expect(HttpStatus.CONFLICT);

      expect(body.message).toMatch(/^Other Viewer's Box is full/);
      expect(await offerStatus(offerId)).toBe('pending');
    });
  });

  describe('closing offers and listings', () => {
    it.each([
      ['declined', 'post', '/decline'],
      ['withdrawn', 'delete', ''],
    ] as const)('returns everything when %s', async (status, method, path) => {
      const { listingId } = await listNew();
      const pokemonId = await data.addPokemon(offerer.userId);
      await data.give(offerer.userId, data.items.boostStone, 5);
      await offer(listingId, { pokemonIds: [pokemonId], items: [stones(5)] });
      const offerId = await offerIdOf(offerer);
      const [allowed, refused] =
        status === 'declined' ? [seller, offerer] : [offerer, seller];

      await send(refused, method, `/offers/${offerId}${path}`).expect(
        HttpStatus.NOT_FOUND,
      );
      await send(allowed, method, `/offers/${offerId}${path}`).expect(
        HttpStatus.NO_CONTENT,
      );

      expect(await offerStatus(offerId)).toBe(status);
      expect(await findPokemon(pokemonId)).toMatchObject({
        isOnTradeHold: false,
      });
      expect(await data.countItem(offerer.userId, data.items.boostStone)).toBe(
        5,
      );

      await send(allowed, method, `/offers/${offerId}${path}`).expect(
        HttpStatus.CONFLICT,
      );
    });

    it('cancels a listing without giving the fee back', async () => {
      const { listingId, pokemonId } = await listNew();
      const offered = await offerNew(listingId);

      await send(offerer, 'delete', `/listings/${listingId}`).expect(
        HttpStatus.NOT_FOUND,
      );
      await send(seller, 'delete', `/listings/${listingId}`).expect(
        HttpStatus.NO_CONTENT,
      );

      expect(await listingStatus(listingId)).toBe('cancelled');
      expect(await moneyOf(seller)).toBe(1500);
      expect(await offerStatus(offered.offerId)).toBe('declined');

      for (const id of [pokemonId, offered.pokemonId]) {
        expect(await findPokemon(id)).toMatchObject({ isOnTradeHold: false });
      }

      await send(seller, 'delete', `/listings/${listingId}`).expect(
        HttpStatus.CONFLICT,
      );
    });

    it('expires past due listings and gives the fee back', async () => {
      const pastDue = await listNew();
      const open = await listNew();
      const offered = await offerNew(pastDue.listingId);
      await makePastDue(pastDue.listingId);

      await app!.get(TradingExpireListingsService).expireListings();

      expect(await listingStatus(pastDue.listingId)).toBe('expired');
      expect(await listingStatus(open.listingId)).toBe('open');
      expect(await moneyOf(seller)).toBe(1500);
      expect(await offerStatus(offered.offerId)).toBe('declined');

      for (const id of [pastDue.pokemonId, offered.pokemonId]) {
        expect(await findPokemon(id)).toMatchObject({ isOnTradeHold: false });
      }
    });
  });

  it('has the open listings, pending offers and history of a player', async () => {
    const open = await listNew();
    const traded = await listNew({ isShiny: true });
    const sent = await offerNew(traded.listingId);
    await send(seller, 'post', `/offers/${sent.offerId}/accept`);
    const pokemonId = await data.addPokemon(offerer.userId);
    await offer(open.listingId, { pokemonIds: [pokemonId] });

    const { body: ofSeller } = await send(seller, 'get', '/mine');
    const { body: ofOfferer } = await send(offerer, 'get', '/mine');

    expect(ofSeller).toMatchObject({
      listings: [
        {
          id: open.listingId,
          pendingOfferCount: 1,
          pokemon: { name: 'Viewmon' },
        },
      ],
      offers: [],
      history: [
        {
          kind: 'listing',
          id: traded.listingId,
          status: 'traded',
          tradedTo: 'Other Viewer',
          pokemon: { name: 'Shiny Viewmon' },
          offered: { pokemon: [{ name: 'Viewmon' }], items: [] },
        },
      ],
    });
    expect(ofOfferer).toMatchObject({
      listings: [],
      offers: [
        {
          listingId: open.listingId,
          sellerName: 'Signed In',
          pokemon: { name: 'Viewmon' },
          offered: { pokemon: [{ name: 'Viewmon' }], items: [] },
        },
      ],
      history: [
        {
          kind: 'offer',
          status: 'accepted',
          listingStatus: 'traded',
          sellerName: 'Signed In',
          pokemon: { name: 'Shiny Viewmon' },
        },
      ],
    });
  });

  it('lists the Pokémon to trade, party first, with what prevents it', async () => {
    const weak = await data.addPokemon(seller.userId, { level: 5 });
    const locked = await data.addPokemon(seller.userId, {
      level: 50,
      isLocked: true,
    });
    const member = await data.addPokemon(seller.userId, {
      inParty: true,
      partyPosition: 1,
    });

    const { body } = await send(seller, 'get', '/tradeable-pokemon').expect(
      HttpStatus.OK,
    );

    expect(body).toMatchObject([
      { id: member, isLastInParty: true },
      { id: locked, isLastInParty: false, isLocked: true },
      { id: weak, isLastInParty: false, isLocked: false },
    ]);

    const { body: none } = await send(
      seller,
      'get',
      '/tradeable-pokemon?search=nothing',
    );
    expect(none).toEqual([]);
  });

  it('lists the items to trade', async () => {
    await data.give(seller.userId, data.items.boostStone, 7);
    await data.give(seller.userId, data.items.viewStone, 0);

    const { body } = await send(seller, 'get', '/tradeable-items').expect(
      HttpStatus.OK,
    );

    expect(body).toEqual([
      expect.objectContaining({
        ...data.items.boostStone,
        name: 'Boost Stone',
        quantity: 7,
      }),
    ]);
  });

  it("has the open listing in the Pokémon's Box page", async () => {
    const { listingId, pokemonId } = await listNew();
    const view = () =>
      request(app!.getHttpServer())
        .get(`/box/${pokemonId}`)
        .set('Cookie', seller.cookie);

    expect((await view()).body.openListingId).toBe(listingId);

    await send(seller, 'delete', `/listings/${listingId}`);

    expect((await view()).body).toMatchObject({
      openListingId: null,
      isLastInParty: false,
    });
  });
});
