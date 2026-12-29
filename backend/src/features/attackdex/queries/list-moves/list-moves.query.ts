import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { ListMovesFilters } from '../../schemas/filters/list-moves-filters.schema.js';
import type { listMovesResponseSchema } from '../../schemas/responses/list-moves-response.schema.js';

export class ListMovesQuery extends Query<
  z.input<typeof listMovesResponseSchema>
> {
  constructor(public readonly filters: ListMovesFilters) {
    super();
  }
}
