export class OffersReturnedEvent {
  constructor(
    readonly sellerId: string,
    readonly offererIds: string[],
    readonly listingId: string,
  ) {}
}
