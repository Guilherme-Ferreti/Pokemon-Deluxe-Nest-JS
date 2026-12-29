import z from 'zod';
import { csvArray } from '../../../../common/schemas/csv-array.schema.js';
import { searchText } from '../../../../common/schemas/search-text.schema.js';
import { Ailment } from '../../../../common/types/ailment.enum.js';
import { MoveTrait } from '../../../../common/types/move-trait.enum.js';
import { PokemonType } from '../../../../common/types/pokemon-type.enum.js';

export const listMovesFiltersSchema = z.object({
  search: searchText.optional(),
  types: csvArray(z.enum(PokemonType)).optional(),
  ailments: csvArray(z.enum(Ailment)).optional(),
  traits: csvArray(z.enum(MoveTrait)).optional(),
  sort: z
    .enum(['name', 'power', 'accuracy', 'ailmentChance', 'flinchChance'])
    .default('name'),
  dir: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});

export type ListMovesFilters = z.infer<typeof listMovesFiltersSchema>;
