import { Command } from '@nestjs/cqrs';
import type { MakeOfferInput } from '../../schemas/inputs/make-offer-input.schema.js';

export class MakeOfferCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly listingId: string,
    public readonly input: MakeOfferInput,
  ) {
    super();
  }
}
