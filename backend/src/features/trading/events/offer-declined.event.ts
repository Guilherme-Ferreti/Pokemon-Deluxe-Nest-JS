/** The seller declined it, instead of the listing being closed. */
export class OfferDeclinedEvent {
  constructor(
    readonly sellerId: string,
    readonly offererId: string,
    readonly listingId: string,
  ) {}
}
