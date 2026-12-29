import type { Ailment, PokemonType } from '@/shared/lib/labels';

export type Move = {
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
