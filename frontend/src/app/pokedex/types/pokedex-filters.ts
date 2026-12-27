import type {
  Generation,
  PokemonType,
  SpeciesTrait,
} from '@/shared/lib/labels';
import type { Sort } from '@/shared/lib/sort';

export const pokedexSortLabels = {
  pokedexOrder: 'Pokédex number',
  name: 'Name',
};

export type PokedexSort = Sort<keyof typeof pokedexSortLabels>;

export type PokedexFilters = PokedexSort & {
  search: string;
  types: PokemonType[];
  traits: SpeciesTrait[];
  generations: Generation[];
};

export const defaultPokedexSort: PokedexSort = {
  sort: 'pokedexOrder',
  dir: 'asc',
};
