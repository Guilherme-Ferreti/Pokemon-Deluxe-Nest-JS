import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { ListSpeciesFilters } from '../../schemas/filters/list-species-filters.schema.js';
import type { listSpeciesResponseSchema } from '../../schemas/responses/list-species-response.schema.js';

export class ListSpeciesQuery extends Query<
  z.input<typeof listSpeciesResponseSchema>
> {
  constructor(
    public readonly userId: string,
    public readonly filters: ListSpeciesFilters,
  ) {
    super();
  }
}
