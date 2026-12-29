import { PasswordHasher } from '@nestjs/authentication';
import { and, eq, inArray, sql } from 'drizzle-orm';
import { randomInt } from 'node:crypto';
import { InventoryItemType } from '../../common/types/inventory-item-type.enum.js';
import { ListingStatus } from '../../common/types/listing-status.enum.js';
import { OfferStatus } from '../../common/types/offer-status.enum.js';
import gameConfig from '../../config/game.config.js';
import { inventoryItems } from '../schemas/inventory-items.schema.js';
import { pokeballs } from '../schemas/pokeballs.schema.js';
import { pokemon } from '../schemas/pokemon.schema.js';
import { specialItems } from '../schemas/special-items.schema.js';
import { species } from '../schemas/species.schema.js';
import {
  type NewTradeListing,
  tradeListings,
} from '../schemas/trade-listings.schema.js';
import { tradeOfferItems } from '../schemas/trade-offer-items.schema.js';
import { tradeOfferPokemon } from '../schemas/trade-offer-pokemon.schema.js';
import {
  type NewTradeOffer,
  tradeOffers,
} from '../schemas/trade-offers.schema.js';
import { users } from '../schemas/users.schema.js';
import {
  buildPokemon,
  DAY_IN_MS,
  fromNow,
  HOUR_IN_MS,
  insertPokemonWithMoves,
  pickRandom,
  pickRandomItems,
  rollPercentage,
  YEAR_IN_MS,
} from './seeder.helpers.js';
import type { SeedDatabase } from './seeder.types.js';

interface Player {
  id: string;
  /** In the Box, and not used in a trade yet. */
  freePokemonIds: string[];
}

interface Listing {
  id: string;
  createdAt: Date;
}

const TRADER_USERNAMES = [
  'Misty',
  'Brock',
  'Gary',
  'Erika',
  'Sabrina',
  'Koga',
  'Blaine',
  'Lorelei',
  'Bruno',
  'Agatha',
  'Lance',
  'Bugsy',
  'Whitney',
  'Morty',
  'Jasmine',
  'Clair',
];

const LOOKING_FOR = [
  'Shiny Dragon types or boost stones',
  'Any Water type above level 50',
  'Boost stones, lots of them',
  'Legendaries only, please',
  'A strong Fire type for my team',
  'TMs or evolution stones',
  'Something shiny, any species',
  null,
  null,
];

const PARTY_SIZE = 2;
const BOX_SIZE = 14;
const SHINY_PERCENTAGE = 15;
const OPEN_LISTINGS_PER_PLAYER = 3;
const MAX_OFFERS_PER_LISTING = 3;
const FINISHED_STATUSES = [
  ListingStatus.Traded,
  ListingStatus.Cancelled,
  ListingStatus.Traded,
  ListingStatus.Expired,
] as const;

const { listingFee, listingDays } = gameConfig().trading;

export async function run(db: SeedDatabase, testUserId: string) {
  const boostStoneId = await getBoostStoneId(db);
  const traders = await createTraders(db, boostStoneId);
  const testUser = await getPlayer(db, testUserId);
  const players = [...traders, testUser];

  await addFinishedListings(db, players, boostStoneId);
  await addOpenListings(db, players, boostStoneId);
}

async function getBoostStoneId(db: SeedDatabase) {
  const [boostStone] = await db
    .select({ id: specialItems.id })
    .from(specialItems)
    .where(eq(specialItems.slug, 'boost-stone'));

  if (!boostStone) throw new Error('The boost stone does not exist.');

  return boostStone.id;
}

async function createTraders(db: SeedDatabase, boostStoneId: string) {
  const password = await new PasswordHasher().hash('password');
  const created = await db
    .insert(users)
    .values(
      TRADER_USERNAMES.map((username) => ({
        username,
        email: `${username.toLowerCase()}@trader.test`,
        emailVerifiedAt: new Date(),
        password,
        money: 50_000,
        createdAt: fromNow(-randomInt(30 * DAY_IN_MS, YEAR_IN_MS)),
      })),
    )
    .returning({ id: users.id });

  await addPokemon(
    db,
    created.map(({ id }) => id),
  );

  await db.insert(inventoryItems).values(
    created.map(({ id }) => ({
      userId: id,
      itemType: InventoryItemType.SpecialItem,
      itemId: boostStoneId,
      quantity: randomInt(20, 300),
    })),
  );

  const traders: Player[] = [];

  for (const { id } of created) traders.push(await getPlayer(db, id));

  return traders;
}

async function addPokemon(db: SeedDatabase, userIds: string[]) {
  const allSpecies = await db
    .select({ id: species.id, genderRate: species.genderRate })
    .from(species);
  const balls = await db.select({ id: pokeballs.id }).from(pokeballs);

  const rows = userIds.flatMap((userId) =>
    pickRandomItems(allSpecies, PARTY_SIZE + BOX_SIZE).map((row, index) =>
      buildPokemon(userId, row, {
        pokeballId: pickRandom(balls).id,
        isShiny: rollPercentage(SHINY_PERCENTAGE),
        inParty: index < PARTY_SIZE,
        partyPosition: index < PARTY_SIZE ? index + 1 : null,
      }),
    ),
  );

  await insertPokemonWithMoves(db, rows);
}

async function getPlayer(db: SeedDatabase, id: string): Promise<Player> {
  const boxed = await db
    .select({ id: pokemon.id })
    .from(pokemon)
    .where(and(eq(pokemon.userId, id), eq(pokemon.inParty, false)))
    .orderBy(sql`random()`)
    .limit(BOX_SIZE);

  return { id, freePokemonIds: boxed.map((row) => row.id) };
}

async function addFinishedListings(
  db: SeedDatabase,
  players: Player[],
  boostStoneId: string,
) {
  for (const [index, seller] of players.entries()) {
    const status = FINISHED_STATUSES[index % FINISHED_STATUSES.length];
    const finishedAt = fromNow(-randomInt(HOUR_IN_MS, 5 * DAY_IN_MS));
    const daysOpen = status === ListingStatus.Expired ? listingDays : 1;
    const [pokemonId] = takePokemon(seller, 1);
    const listing = await addListing(db, {
      userId: seller.id,
      pokemonId,
      status,
      createdAt: new Date(finishedAt.getTime() - daysOpen * DAY_IN_MS),
      updatedAt: finishedAt,
      tradedAt: status === ListingStatus.Traded ? finishedAt : null,
    });

    const [offerer] = pickRandomItems(
      players.filter((player) => player !== seller),
      1,
    );
    const offeredIds = takePokemon(offerer, 1);
    const isTraded = status === ListingStatus.Traded;

    await addOffer(db, offeredIds, boostStoneId, {
      listingId: listing.id,
      userId: offerer.id,
      status: isTraded ? OfferStatus.Accepted : OfferStatus.Declined,
      createdAt: listing.createdAt,
      updatedAt: finishedAt,
    });

    if (isTraded) {
      await changeOwner(db, [pokemonId], offerer.id);
      await changeOwner(db, offeredIds, seller.id);
    }
  }
}

async function addOpenListings(
  db: SeedDatabase,
  players: Player[],
  boostStoneId: string,
) {
  const listings: (Listing & { seller: Player })[] = [];

  for (const seller of players) {
    for (const pokemonId of takePokemon(seller, OPEN_LISTINGS_PER_PLAYER)) {
      const listing = await addListing(db, {
        userId: seller.id,
        pokemonId,
        createdAt: fromNow(
          -randomInt(HOUR_IN_MS, (listingDays - 1) * DAY_IN_MS),
        ),
      });

      await putOnHold(db, [pokemonId]);
      listings.push({ ...listing, seller });
    }
  }

  for (const { id, createdAt, seller } of listings) {
    const offerers = pickRandomItems(
      players.filter((player) => player !== seller),
      randomInt(MAX_OFFERS_PER_LISTING + 1),
    );

    for (const offerer of offerers) {
      const offeredIds = takePokemon(offerer, randomInt(3));

      await addOffer(db, offeredIds, boostStoneId, {
        listingId: id,
        userId: offerer.id,
        createdAt: new Date(randomInt(createdAt.getTime(), Date.now())),
      });
      await putOnHold(db, offeredIds);
    }
  }
}

const takePokemon = ({ freePokemonIds }: Player, amount: number) =>
  freePokemonIds.splice(0, amount);

async function addListing(
  db: SeedDatabase,
  attributes: Omit<NewTradeListing, 'fee' | 'expiresAt' | 'createdAt'> & {
    createdAt: Date;
  },
): Promise<Listing> {
  const { createdAt } = attributes;
  const [listing] = await db
    .insert(tradeListings)
    .values({
      lookingFor: pickRandom(LOOKING_FOR),
      fee: listingFee,
      expiresAt: new Date(createdAt.getTime() + listingDays * DAY_IN_MS),
      ...attributes,
    })
    .returning({ id: tradeListings.id });

  return { id: listing.id, createdAt };
}

async function addOffer(
  db: SeedDatabase,
  pokemonIds: string[],
  boostStoneId: string,
  attributes: NewTradeOffer,
) {
  const [{ id: offerId }] = await db
    .insert(tradeOffers)
    .values(attributes)
    .returning({ id: tradeOffers.id });

  if (pokemonIds.length > 0) {
    await db
      .insert(tradeOfferPokemon)
      .values(pokemonIds.map((pokemonId) => ({ offerId, pokemonId })));
  }

  if (pokemonIds.length === 0 || rollPercentage(40)) {
    await db.insert(tradeOfferItems).values({
      offerId,
      itemType: InventoryItemType.SpecialItem,
      itemId: boostStoneId,
      quantity: randomInt(1, 21),
    });
  }
}

async function changeOwner(
  db: SeedDatabase,
  pokemonIds: string[],
  userId: string,
) {
  await db
    .update(pokemon)
    .set({ userId })
    .where(inArray(pokemon.id, pokemonIds));
}

async function putOnHold(db: SeedDatabase, pokemonIds: string[]) {
  await db
    .update(pokemon)
    .set({ isOnTradeHold: true })
    .where(inArray(pokemon.id, pokemonIds));
}
