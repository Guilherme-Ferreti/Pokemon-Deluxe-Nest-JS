import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../../database/types.js';
import { EventsService } from '../../../events/events.service.js';
import { OfferDeclinedEvent } from '../events/offer-declined.event.js';
import { TradingService } from './trading.service.js';

@Injectable()
export class TradingDeclineOfferService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly tradingService: TradingService,
    private readonly eventsService: EventsService,
  ) {}

  async declineOffer(userId: string, offerId: string) {
    const { offererId, listingId } = await this.db.transaction(async (tx) => {
      const { listing, offer } = await this.tradingService.lockListingOfOffer(
        tx,
        offerId,
      );

      if (listing.userId !== userId)
        throw new NotFoundException('Offer not found.');

      this.tradingService.ensureOfferIsPending(offer);

      await this.tradingService.declineOffers(tx, [offerId]);

      return { offererId: offer.userId, listingId: listing.id };
    });

    await this.eventsService.emit(
      new OfferDeclinedEvent(userId, offererId, listingId),
    );
  }
}
