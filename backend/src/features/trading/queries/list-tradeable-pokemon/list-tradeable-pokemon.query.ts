import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { ListTradeablePokemonFilters } from '../../schemas/filters/list-tradeable-pokemon-filters.schema.js';
import type { tradeablePokemonSchema } from '../../schemas/responses/tradeable-pokemon.schema.js';

export class ListTradeablePokemonQuery extends Query<
  z.input<typeof tradeablePokemonSchema>[]
> {
  constructor(
    public readonly userId: string,
    public readonly filters: ListTradeablePokemonFilters,
  ) {
    super();
  }
}
