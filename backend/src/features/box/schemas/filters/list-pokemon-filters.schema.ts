import z from 'zod';
import { csvArray } from '../../../../common/schemas/csv-array.schema.js';
import { searchText } from '../../../../common/schemas/search-text.schema.js';
import { Generation } from '../../../../common/types/generation.enum.js';
import { PokemonTrait } from '../../../../common/types/pokemon-trait.enum.js';
import { PokemonType } from '../../../../common/types/pokemon-type.enum.js';

export const listPokemonFiltersSchema = z.object({
  search: searchText.optional(),
  types: csvArray(z.enum(PokemonType), { max: 2 }).optional(),
  traits: csvArray(z.enum(PokemonTrait)).optional(),
  generations: csvArray(z.enum(Generation)).optional(),
  sort: z
    .enum(['caughtAt', 'experience', 'level', 'pokedexOrder'])
    .default('caughtAt'),
  dir: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});

export type ListPokemonFilters = z.infer<typeof listPokemonFiltersSchema>;
