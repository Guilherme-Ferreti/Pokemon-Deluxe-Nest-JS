import { Command } from '@nestjs/cqrs';

export class DeclineOfferCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly offerId: string,
  ) {
    super();
  }
}
