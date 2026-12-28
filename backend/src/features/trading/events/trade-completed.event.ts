export class TradeCompletedEvent {
  constructor(
    readonly sellerId: string,
    readonly offererId: string,
    readonly listingId: string,
  ) {}
}
