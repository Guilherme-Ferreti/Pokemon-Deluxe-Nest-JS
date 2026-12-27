import z from 'zod';
import { searchText } from '../../../common/schemas/search-text.schema.js';

export const autocompleteSpeciesQuerySchema = z.object({
  search: searchText,
});

export type AutocompleteSpeciesQuery = z.infer<
  typeof autocompleteSpeciesQuerySchema
>;
