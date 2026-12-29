import z from 'zod';
import { searchText } from '../../../../common/schemas/search-text.schema.js';

export const listPokemonFiltersSchema = z.object({
  from: z.enum(['party', 'box']),
  search: searchText.optional(),
});

export type ListPokemonFilters = z.infer<typeof listPokemonFiltersSchema>;
