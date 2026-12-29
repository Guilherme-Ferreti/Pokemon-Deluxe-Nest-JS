import {
  speciesTraitLabels,
  type Generation,
  type PokemonType,
  type SortDirection,
} from '@/shared/lib/labels';

export const pokemonTraitLabels = { shiny: 'Shiny', ...speciesTraitLabels };

export const boxSortLabels = {
  caughtAt: 'Catch date',
  experience: 'Experience',
  level: 'Level',
  pokedexOrder: 'Pokédex number',
};

export type PokemonTrait = keyof typeof pokemonTraitLabels;
export type BoxSort = keyof typeof boxSortLabels;

export type BoxFilters = {
  search: string;
  types: PokemonType[];
  traits: PokemonTrait[];
  generations: Generation[];
  sort: BoxSort;
  dir: SortDirection;
};

export const defaultBoxSort: BoxSort = 'caughtAt';
export const defaultBoxDir: SortDirection = 'desc';
