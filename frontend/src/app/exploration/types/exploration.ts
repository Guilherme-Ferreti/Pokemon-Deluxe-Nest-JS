import type { Area, PokemonGender, PokemonType } from '@/shared/lib/labels';

export type ExploreArea = {
  slug: Area;
  types: [PokemonType, PokemonType];
};

export type ExploreAreas = {
  areas: ExploreArea[];
  isBattleOngoing: boolean;
};

export type Encounter = {
  name: string;
  sprite: string | null;
  gender: PokemonGender;
  level: number;
  types: PokemonType[];
  isShiny: boolean;
  rareTrait: 'legendary' | 'mythical' | null;
};

export type ExploreAreaDetails = ExploreArea & {
  isBattleOngoing: boolean;
  encounter: Encounter | null;
};

export type AreaSpecies = {
  slug: string;
  name: string;
  portrait: string | null;
  types: PokemonType[];
};
