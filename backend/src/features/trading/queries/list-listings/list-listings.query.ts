import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { ListListingsFilters } from '../../schemas/filters/list-listings-filters.schema.js';
import type { listListingsResponseSchema } from '../../schemas/responses/list-listings-response.schema.js';

export class ListListingsQuery extends Query<
  z.input<typeof listListingsResponseSchema>
> {
  constructor(public readonly filters: ListListingsFilters) {
    super();
  }
}
