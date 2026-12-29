import { Command } from '@nestjs/cqrs';
import type z from 'zod';
import type { BuyItemInput } from '../../schemas/inputs/buy-item-input.schema.js';
import type { buyItemResponseSchema } from '../../schemas/responses/buy-item-response.schema.js';

export class BuyItemCommand extends Command<
  z.input<typeof buyItemResponseSchema>
> {
  constructor(
    public readonly userId: string,
    public readonly input: BuyItemInput,
  ) {
    super();
  }
}
