import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { NotificationKind } from '../../../common/types/notification-kind.enum.js';
import { ListingExpiredEvent } from '../../trading/events/listing-expired.event.js';
import { OfferDeclinedEvent } from '../../trading/events/offer-declined.event.js';
import { OfferMadeEvent } from '../../trading/events/offer-made.event.js';
import { OffersReturnedEvent } from '../../trading/events/offers-returned.event.js';
import { TradeCompletedEvent } from '../../trading/events/trade-completed.event.js';
import { NotifyTraderService } from '../services/notify-trader.service.js';

@Injectable()
export class NotificationsListener {
  constructor(private readonly notifyTraderService: NotifyTraderService) {}

  @OnEvent(OfferMadeEvent.name)
  async onOfferMade({ sellerId, offererId, listingId }: OfferMadeEvent) {
    await this.notifyTraderService.notifyAboutOffer(sellerId, {
      kind: NotificationKind.OfferReceived,
      listingId,
      otherPlayerId: offererId,
    });
  }

  @OnEvent(TradeCompletedEvent.name)
  async onTradeCompleted({
    sellerId,
    offererId,
    listingId,
  }: TradeCompletedEvent) {
    await this.notifyTraderService.notifyAboutOffer(offererId, {
      kind: NotificationKind.OfferAccepted,
      listingId,
      otherPlayerId: sellerId,
    });
  }

  @OnEvent(OfferDeclinedEvent.name)
  async onOfferDeclined({
    sellerId,
    offererId,
    listingId,
  }: OfferDeclinedEvent) {
    await this.notifyTraderService.notifyAboutOffer(offererId, {
      kind: NotificationKind.OfferDeclined,
      listingId,
      otherPlayerId: sellerId,
    });
  }

  @OnEvent(OffersReturnedEvent.name)
  async onOffersReturned({
    sellerId,
    offererIds,
    listingId,
  }: OffersReturnedEvent) {
    for (const offererId of offererIds) {
      await this.notifyTraderService.notifyAboutOffer(offererId, {
        kind: NotificationKind.OfferReturned,
        listingId,
        otherPlayerId: sellerId,
      });
    }
  }

  @OnEvent(ListingExpiredEvent.name)
  async onListingExpired({ sellerId, listingId, refund }: ListingExpiredEvent) {
    await this.notifyTraderService.notifyAboutExpiredListing(sellerId, {
      listingId,
      refund,
    });
  }
}
