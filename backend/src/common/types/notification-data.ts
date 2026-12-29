import type { NotificationKind } from './notification-kind.enum.js';

interface AboutListing {
  listingId: string;
  pokemonName: string;
}

/** Names are kept as they were when it happened. */
export type NotificationData =
  | (AboutListing & {
      kind:
        | NotificationKind.OfferReceived
        | NotificationKind.OfferAccepted
        | NotificationKind.OfferDeclined
        | NotificationKind.OfferReturned;
      playerUsername: string;
    })
  | (AboutListing & {
      kind: NotificationKind.ListingExpired;
      refund: number;
    });
