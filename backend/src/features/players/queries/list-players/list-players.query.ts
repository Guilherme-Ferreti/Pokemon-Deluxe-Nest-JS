import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { ListPlayersFilters } from '../../schemas/filters/list-players-filters.schema.js';
import type { listPlayersResponseSchema } from '../../schemas/responses/list-players-response.schema.js';

export class ListPlayersQuery extends Query<
  z.input<typeof listPlayersResponseSchema>
> {
  constructor(public readonly filters: ListPlayersFilters) {
    super();
  }
}
