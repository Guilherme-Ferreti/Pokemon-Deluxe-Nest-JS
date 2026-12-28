import type { PokemonGender, PokemonType, Region } from '@/shared/lib/labels';

export type GymTeamMember = {
  id: string;
  name: string;
  portrait: string | null;
  level: number;
  isShiny: boolean;
};

export type Gym = {
  id: string;
  name: string;
  fullName: string;
  sprite: string | null;
  badgeName: string | null;
  gymType: PokemonType | null;
  position: number;
  payout: number;
  team: GymTeamMember[];
  isWon: boolean;
};

export type EliteFourMember = {
  id: string;
  name: string;
  fullName: string;
  sprite: string | null;
  role: 'elite-four' | 'champion';
};

export type EliteFour = {
  members: EliteFourMember[];
  isChampionBeaten: boolean;
  championPrize: number;
  activeRun: { region: Region; stage: number } | null;
};

export type GymPartyPokemon = GymTeamMember & { gender: PokemonGender };

export type GymRegion = {
  region: Region;
  gyms: Gym[];
  eliteFour: EliteFour;
  party: GymPartyPokemon[];
  isBattleOngoing: boolean;
};
