import z from 'zod';
import { csvArray } from '../../../../common/schemas/csv-array.schema.js';
import { searchText } from '../../../../common/schemas/search-text.schema.js';
import { Generation } from '../../../../common/types/generation.enum.js';
import { PokemonType } from '../../../../common/types/pokemon-type.enum.js';
import { SpeciesTrait } from '../../../../common/types/species-trait.enum.js';

export const listSpeciesFiltersSchema = z.object({
  search: searchText.optional(),
  types: csvArray(z.enum(PokemonType), { max: 2 }).optional(),
  traits: csvArray(z.enum(SpeciesTrait)).optional(),
  generations: csvArray(z.enum(Generation)).optional(),
  sort: z.enum(['pokedexOrder', 'name']).default('pokedexOrder'),
  dir: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});

export type ListSpeciesFilters = z.infer<typeof listSpeciesFiltersSchema>;
