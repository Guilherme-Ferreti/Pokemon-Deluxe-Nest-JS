import { Command } from '@nestjs/cqrs';

export class AcceptOfferCommand extends Command<void> {
  constructor(
    public readonly sellerId: string,
    public readonly offerId: string,
  ) {
    super();
  }
}
