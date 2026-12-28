import type { PokemonGender, PokemonType } from '@/shared/lib/labels';

export type PartyMember = {
  id: string;
  name: string;
  gender: PokemonGender;
  portrait: string | null;
  level: number;
  boost: number;
  types: PokemonType[];
};

export type Party = {
  members: PartyMember[];
  maxSize: number;
  isBattleOngoing: boolean;
};
