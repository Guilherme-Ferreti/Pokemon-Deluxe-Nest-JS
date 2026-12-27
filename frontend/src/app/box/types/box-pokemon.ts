import type { PokemonGender, PokemonType } from '@/shared/lib/labels';

export type BoxPokemon = {
  id: string;
  name: string;
  gender: PokemonGender;
  frontSprite: string | null;
  level: number;
  experience: number;
  inParty: boolean;
  isOnTradeHold: boolean;
  species: {
    slug: string;
    types: PokemonType[];
  };
  moves: { name: string }[];
};
