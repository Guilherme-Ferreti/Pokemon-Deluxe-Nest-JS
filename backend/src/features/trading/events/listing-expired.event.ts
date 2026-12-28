export class ListingExpiredEvent {
  constructor(
    readonly sellerId: string,
    readonly listingId: string,
    readonly refund: number,
  ) {}
}
