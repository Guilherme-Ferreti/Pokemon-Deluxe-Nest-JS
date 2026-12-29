import { Command } from '@nestjs/cqrs';
import type z from 'zod';
import type { purchaseIncubatorResponseSchema } from '../../schemas/responses/purchase-incubator-response.schema.js';

export class PurchaseIncubatorCommand extends Command<
  z.input<typeof purchaseIncubatorResponseSchema>
> {
  constructor(
    public readonly userId: string,
    public readonly incubatorIndex: number,
  ) {
    super();
  }
}
