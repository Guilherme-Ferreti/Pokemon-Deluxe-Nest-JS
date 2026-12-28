import type { PokemonGender } from './pokemon-gender.enum.js';

export interface EncounterTrainer {
  name: string;
  payout: number;
  team: {
    speciesId: string;
    level: number;
    gender: PokemonGender;
    isShiny: boolean;
  }[];
}
