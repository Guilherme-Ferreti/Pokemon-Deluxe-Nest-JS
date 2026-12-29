import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { listPokemonResponseSchema } from '../../schemas/responses/list-pokemon-response.schema.js';
import type { ListPokemonFilters } from '../../schemas/filters/list-pokemon-filters.schema.js';

export class ListPokemonQuery extends Query<
  z.input<typeof listPokemonResponseSchema>
> {
  constructor(
    public readonly userId: string,
    public readonly filters: ListPokemonFilters,
  ) {
    super();
  }
}
