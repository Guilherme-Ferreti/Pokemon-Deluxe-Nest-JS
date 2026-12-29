import type { Area, PokemonGender, PokemonType } from '@/shared/lib/labels';

export type ExploreArea = {
  slug: Area;
  types: [PokemonType, PokemonType];
};

export type ExploreAreas = {
  areas: ExploreArea[];
  isBattleOngoing: boolean;
};

export type WildEncounter = {
  kind: 'pokemon';
  name: string;
  sprite: string | null;
  gender: PokemonGender;
  level: number;
  types: PokemonType[];
  isShiny: boolean;
  rareTrait: 'legendary' | 'mythical' | null;
};

export type TrainerEncounter = {
  kind: 'trainer';
  name: string;
  payout: number;
  levelRange: string;
  team: { name: string; portrait: string | null }[];
};

export type ExploreAreaDetails = ExploreArea & {
  isBattleOngoing: boolean;
  encounter: WildEncounter | TrainerEncounter | null;
};

export type AreaSpecies = {
  slug: string;
  name: string;
  portrait: string | null;
  types: PokemonType[];
};
