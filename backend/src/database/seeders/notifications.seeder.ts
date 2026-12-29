import { eq } from 'drizzle-orm';
import { NotificationKind } from '../../common/types/notification-kind.enum.js';
import { displayName } from '../../features/pokemon/mechanics/appearance.js';
import { notifications } from '../schemas/notifications.schema.js';
import { pokemon } from '../schemas/pokemon.schema.js';
import { species } from '../schemas/species.schema.js';
import { tradeListings } from '../schemas/trade-listings.schema.js';
import { tradeOffers } from '../schemas/trade-offers.schema.js';
import { users } from '../schemas/users.schema.js';
import type { SeedDatabase } from './seeder.types.js';

/** Tells the test user about the offers on their listings. */
export async function run(db: SeedDatabase, testUserId: string) {
  const received = await db
    .select({
      listingId: tradeListings.id,
      speciesName: species.name,
      isShiny: pokemon.isShiny,
      playerUsername: users.username,
      createdAt: tradeOffers.createdAt,
    })
    .from(tradeOffers)
    .innerJoin(tradeListings, eq(tradeListings.id, tradeOffers.listingId))
    .innerJoin(pokemon, eq(pokemon.id, tradeListings.pokemonId))
    .innerJoin(species, eq(species.id, pokemon.speciesId))
    .innerJoin(users, eq(users.id, tradeOffers.userId))
    .where(eq(tradeListings.userId, testUserId));

  if (received.length === 0) return;

  await db.insert(notifications).values(
    received.map(
      ({ listingId, speciesName, isShiny, playerUsername, createdAt }) => ({
        userId: testUserId,
        data: {
          kind: NotificationKind.OfferReceived as const,
          listingId,
          pokemonName: displayName(speciesName, isShiny),
          playerUsername,
        },
        createdAt,
      }),
    ),
  );
}
