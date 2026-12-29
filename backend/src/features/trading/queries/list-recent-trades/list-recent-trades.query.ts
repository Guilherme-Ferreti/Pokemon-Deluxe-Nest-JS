import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { recentTradeSchema } from '../../schemas/responses/recent-trade.schema.js';

export class ListRecentTradesQuery extends Query<
  z.input<typeof recentTradeSchema>[]
> {
  constructor(public readonly limit?: number) {
    super();
  }
}
