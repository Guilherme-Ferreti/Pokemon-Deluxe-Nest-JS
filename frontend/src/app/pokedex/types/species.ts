import type {
  Ailment,
  Generation,
  PokemonGender,
  PokemonType,
  SpeciesTrait,
} from '@/shared/lib/labels';

export type SpeciesListItem = {
  id: string;
  slug: string;
  name: string;
  types: PokemonType[];
  pokedexNumber: number;
  generation: Generation;
  portrait: string | null;
  regularInBox: boolean;
  shinyInBox: boolean;
};

export type SpeciesSummary = {
  slug: string;
  name: string;
  pokedexNumber: number;
  portrait: string | null;
};

export type Evolution = {
  species: Omit<SpeciesSummary, 'pokedexNumber'>;
  minLevel: number | null;
  gender: PokemonGender | null;
  evolutionItem: { name: string; sprite: string | null } | null;
};

export type BaseMove = {
  id: string;
  name: string;
  type: PokemonType;
  power: number | null;
  accuracy: number;
  ailment: Ailment | null;
  ailmentChance: number | null;
  flinchChance: number | null;
  isZMove: boolean;
  isDynamaxMove: boolean;
};

type CatchCounts = { regular: number; shiny: number };

export type SpeciesDetails = {
  id: string;
  slug: string;
  name: string;
  types: PokemonType[];
  pokedexNumber: number;
  genus: string;
  textEntry: string;
  sprites: { frontDefault: string | null };
  portraits: { regular: string | null; shiny: string | null };
  traits: SpeciesTrait[];
  generation: Generation;
  catchRatePercentage: number | null;
  genderRatio: { male: number; female: number } | null;
  damageTaken: Record<PokemonType, number>;
  previousSpecies: SpeciesSummary | null;
  nextSpecies: SpeciesSummary | null;
  catchStatistics: { global: CatchCounts; currentUser: CatchCounts };
  evolutionChain: { previous: Evolution[]; into: Evolution[] };
  baseMoves: BaseMove[];
};
