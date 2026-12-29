import z from 'zod';
import { searchText } from '../../../../common/schemas/search-text.schema.js';

export const listPlayersFiltersSchema = z.object({
  search: searchText.optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});

export type ListPlayersFilters = z.infer<typeof listPlayersFiltersSchema>;
