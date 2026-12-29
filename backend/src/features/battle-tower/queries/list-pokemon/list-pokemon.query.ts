import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { ListPokemonFilters } from '../../schemas/filters/list-pokemon-filters.schema.js';
import type { towerPokemonSchema } from '../../schemas/responses/tower-pokemon.schema.js';

export class ListPokemonQuery extends Query<
  z.input<typeof towerPokemonSchema>[]
> {
  constructor(
    public readonly userId: string,
    public readonly filters: ListPokemonFilters,
  ) {
    super();
  }
}
