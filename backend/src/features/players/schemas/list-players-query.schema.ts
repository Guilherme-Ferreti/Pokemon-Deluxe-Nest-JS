import z from 'zod';
import { searchText } from '../../../common/schemas/search-text.schema.js';

export const listPlayersQuerySchema = z.object({
  search: searchText.optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});

export type ListPlayersQuery = z.infer<typeof listPlayersQuerySchema>;
