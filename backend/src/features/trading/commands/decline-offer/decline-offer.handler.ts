import { NotFoundException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../../../database/types.js';
import { EventsService } from '../../../../events/events.service.js';
import { OfferDeclinedEvent } from '../../events/offer-declined.event.js';
import { TradingService } from '../../services/trading.service.js';
import { DeclineOfferCommand } from './decline-offer.command.js';

@CommandHandler(DeclineOfferCommand)
export class DeclineOfferHandler implements ICommandHandler<DeclineOfferCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly tradingService: TradingService,
    private readonly eventsService: EventsService,
  ) {}

  async execute({ userId, offerId }: DeclineOfferCommand) {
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
