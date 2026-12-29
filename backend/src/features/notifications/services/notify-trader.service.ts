import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import type { NotificationData } from '../../../common/types/notification-data.js';
import { NotificationKind } from '../../../common/types/notification-kind.enum.js';
import { notifications } from '../../../database/schemas/notifications.schema.js';
import { pokemon } from '../../../database/schemas/pokemon.schema.js';
import { species } from '../../../database/schemas/species.schema.js';
import { tradeListings } from '../../../database/schemas/trade-listings.schema.js';
import { users } from '../../../database/schemas/users.schema.js';
import type { Database } from '../../../database/types.js';
import { displayName } from '../../pokemon/mechanics/appearance.js';

@Injectable()
export class NotifyTraderService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async notifyAboutOffer(
    userId: string,
    {
      kind,
      listingId,
      otherPlayerId,
    }: {
      kind: Exclude<NotificationKind, NotificationKind.ListingExpired>;
      listingId: string;
      otherPlayerId: string;
    },
  ) {
    const [{ username: playerUsername }] = await this.db
      .select({ username: users.username })
      .from(users)
      .where(eq(users.id, otherPlayerId));

    await this.addNotification(userId, {
      kind,
      listingId,
      pokemonName: await this.getPokemonName(listingId),
      playerUsername,
    });
  }

  async notifyAboutExpiredListing(
    userId: string,
    { listingId, refund }: { listingId: string; refund: number },
  ) {
    await this.addNotification(userId, {
      kind: NotificationKind.ListingExpired,
      listingId,
      pokemonName: await this.getPokemonName(listingId),
      refund,
    });
  }

  private async getPokemonName(listingId: string) {
    const [listed] = await this.db
      .select({ isShiny: pokemon.isShiny, speciesName: species.name })
      .from(tradeListings)
      .innerJoin(pokemon, eq(pokemon.id, tradeListings.pokemonId))
      .innerJoin(species, eq(species.id, pokemon.speciesId))
      .where(eq(tradeListings.id, listingId));

    return displayName(listed.speciesName, listed.isShiny);
  }

  private async addNotification(userId: string, data: NotificationData) {
    await this.db.insert(notifications).values({ userId, data });
  }
}
