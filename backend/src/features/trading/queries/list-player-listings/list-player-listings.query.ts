import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { marketListingSchema } from '../../schemas/responses/market-listing.schema.js';

export class ListPlayerListingsQuery extends Query<
  z.input<typeof marketListingSchema>[]
> {
  constructor(public readonly playerId: string) {
    super();
  }
}
