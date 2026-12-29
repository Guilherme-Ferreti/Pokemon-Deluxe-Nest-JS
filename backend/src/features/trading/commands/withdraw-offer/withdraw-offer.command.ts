import { Command } from '@nestjs/cqrs';

export class WithdrawOfferCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly offerId: string,
  ) {
    super();
  }
}
