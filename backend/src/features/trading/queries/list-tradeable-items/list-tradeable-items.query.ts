import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { tradedItemSchema } from '../../schemas/responses/traded-item.schema.js';

export class ListTradeableItemsQuery extends Query<
  z.input<typeof tradedItemSchema>[]
> {
  constructor(public readonly userId: string) {
    super();
  }
}
