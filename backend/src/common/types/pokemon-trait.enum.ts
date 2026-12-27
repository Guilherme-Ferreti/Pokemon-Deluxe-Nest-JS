import { SpeciesTrait } from './species-trait.enum.js';

export const PokemonTrait = {
  Shiny: 'shiny',
  ...SpeciesTrait,
} as const;

export type PokemonTrait = (typeof PokemonTrait)[keyof typeof PokemonTrait];
