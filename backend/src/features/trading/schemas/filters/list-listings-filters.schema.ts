import z from 'zod';
import { csvArray } from '../../../../common/schemas/csv-array.schema.js';
import { searchText } from '../../../../common/schemas/search-text.schema.js';
import { PokemonType } from '../../../../common/types/pokemon-type.enum.js';
import gameConfig from '../../../../config/game.config.js';

const { maxBoost, maxLevel } = gameConfig().pokemon;

export const listListingsFiltersSchema = z.object({
  search: searchText.optional(),
  types: csvArray(z.enum(PokemonType), { max: 2 }).optional(),
  isShiny: z.stringbool().optional(),
  minBoost: z.coerce.number().int().min(1).max(maxBoost).optional(),
  minLevel: z.coerce.number().int().min(1).max(maxLevel).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});

export type ListListingsFilters = z.infer<typeof listListingsFiltersSchema>;
