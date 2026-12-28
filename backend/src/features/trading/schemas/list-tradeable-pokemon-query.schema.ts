import z from 'zod';
import { searchText } from '../../../common/schemas/search-text.schema.js';

export const listTradeablePokemonQuerySchema = z.object({
  search: searchText.optional(),
});

export type ListTradeablePokemonQuery = z.infer<
  typeof listTradeablePokemonQuerySchema
>;
