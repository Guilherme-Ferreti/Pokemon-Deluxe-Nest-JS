import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { AutocompleteSpeciesFilters } from '../../schemas/filters/autocomplete-species-filters.schema.js';
import type { speciesSummarySchema } from '../../schemas/responses/species-summary.schema.js';

export class AutocompleteSpeciesQuery extends Query<
  z.input<typeof speciesSummarySchema>[]
> {
  constructor(public readonly filters: AutocompleteSpeciesFilters) {
    super();
  }
}
