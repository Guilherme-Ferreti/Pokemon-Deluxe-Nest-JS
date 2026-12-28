import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { ListingStatus } from '../../../common/types/listing-status.enum.js';
import { tradeListings } from '../../../database/schemas/trade-listings.schema.js';
import type { Database } from '../../../database/types.js';
import { TradingService } from './trading.service.js';

@Injectable()
export class TradingCancelListingService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly tradingService: TradingService,
  ) {}

  async cancelListing(userId: string, listingId: string) {
    await this.db.transaction(async (tx) => {
      const listing = await this.tradingService.lockListing(tx, listingId);

      if (listing.userId !== userId) {
        throw new NotFoundException('Listing not found.');
      }

      this.tradingService.ensureListingIsOpen(listing);

      await this.tradingService.lockPlayers(tx, listing);

      await tx
        .update(tradeListings)
        .set({ status: ListingStatus.Cancelled })
        .where(eq(tradeListings.id, listingId));

      await this.tradingService.releasePokemon(tx, listing.pokemonId);
      await this.tradingService.declinePendingOffers(tx, listingId);
    });
  }
}
