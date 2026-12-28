export class OfferMadeEvent {
  constructor(
    readonly sellerId: string,
    readonly offererId: string,
    readonly listingId: string,
  ) {}
}
