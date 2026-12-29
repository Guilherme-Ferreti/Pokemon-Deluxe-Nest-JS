import z from 'zod';
import { searchText } from '../../../../common/schemas/search-text.schema.js';

export const autocompleteSpeciesFiltersSchema = z.object({
  search: searchText,
});

export type AutocompleteSpeciesFilters = z.infer<
  typeof autocompleteSpeciesFiltersSchema
>;
