import type { PokemonType, TrainerCategory } from '@/shared/lib/labels';

export type TrainerTeamMember = {
  id: string;
  name: string;
  portrait: string | null;
  level: number;
  types: PokemonType[];
  isShiny: boolean;
};

export type Trainer = {
  id: string;
  slug: string;
  name: string;
  sprite: string | null;
  category: TrainerCategory | null;
  levelRange: string;
  types: PokemonType[];
  hasShiny: boolean;
  payout: number;
  estimatedPayout: number;
  team: TrainerTeamMember[];
};

export type TrainerList = {
  trainers: Trainer[];
  isBattleOngoing: boolean;
};
