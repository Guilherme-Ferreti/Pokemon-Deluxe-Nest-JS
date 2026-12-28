import z from 'zod';
import { searchText } from '../../../common/schemas/search-text.schema.js';

export const listTowerPokemonQuerySchema = z.object({
  from: z.enum(['party', 'box']),
  search: searchText.optional(),
});

export type ListTowerPokemonQuery = z.infer<typeof listTowerPokemonQuerySchema>;
