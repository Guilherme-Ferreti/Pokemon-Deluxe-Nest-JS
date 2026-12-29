import z from 'zod';
import { searchText } from '../../../../common/schemas/search-text.schema.js';

export const listTradeablePokemonFiltersSchema = z.object({
  search: searchText.optional(),
});

export type ListTradeablePokemonFilters = z.infer<
  typeof listTradeablePokemonFiltersSchema
>;
