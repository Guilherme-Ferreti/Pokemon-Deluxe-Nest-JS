import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { getListingResponseSchema } from '../../schemas/responses/get-listing-response.schema.js';

export class GetListingQuery extends Query<
  z.input<typeof getListingResponseSchema>
> {
  constructor(
    public readonly viewerId: string,
    public readonly listingId: string,
  ) {
    super();
  }
}
