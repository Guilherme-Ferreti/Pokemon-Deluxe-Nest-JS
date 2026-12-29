import { NotFoundException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { ListingStatus } from '../../../../common/types/listing-status.enum.js';
import { tradeListings } from '../../../../database/schemas/trade-listings.schema.js';
import type { Database } from '../../../../database/types.js';
import { EventsService } from '../../../../events/events.service.js';
import { OffersReturnedEvent } from '../../events/offers-returned.event.js';
import { TradingService } from '../../services/trading.service.js';
import { CancelListingCommand } from './cancel-listing.command.js';

@CommandHandler(CancelListingCommand)
export class CancelListingHandler implements ICommandHandler<CancelListingCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly tradingService: TradingService,
    private readonly eventsService: EventsService,
  ) {}

  async execute({ userId, listingId }: CancelListingCommand) {
    const declinedIds = await this.db.transaction(async (tx) => {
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

      return this.tradingService.declinePendingOffers(tx, listingId);
    });

    await this.eventsService.emit(
      new OffersReturnedEvent(userId, declinedIds, listingId),
    );
  }
}
