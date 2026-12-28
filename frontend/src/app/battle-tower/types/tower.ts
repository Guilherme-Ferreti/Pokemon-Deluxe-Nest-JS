import type { PokemonGender } from '@/shared/lib/labels';

export type TowerPokemon = {
  id: string;
  name: string;
  gender: PokemonGender;
  portrait: string | null;
  level: number;
};

type TowerRunMember = {
  pokemonId: string;
  name: string;
  gender: PokemonGender;
  portrait: string | null;
};

export type TowerActiveMember = TowerRunMember & {
  level: number;
  boost: number;
  currentHp: number;
  maxHp: number;
};

export type TowerActiveRun = {
  floor: number;
  floorsClimbed: number;
  battlePointsEarned: number;
  previousCheckpoint: number;
  nextCheckpoint: number;
  isCheckpointReached: boolean;
  opponentLevel: number;
  opponentBoost: number;
  opponentTeamSize: number;
  isInBattle: boolean;
  team: TowerActiveMember[];
};

export type TowerEndedMember = TowerRunMember & {
  payment: {
    earnedExperience: number;
    levelBefore: number;
    levelAfter: number;
    isAtMaxLevel: boolean;
  } | null;
};

export type TowerEndedRun = {
  floorsClimbed: number;
  battlePointsEarned: number;
  isNewBest: boolean;
  team: TowerEndedMember[];
};

export type Tower = {
  bestTowerFloor: number;
  battlePoints: number;
  topFloor: number;
  teamSize: number;
  boxPickerSize: number;
  isBattleOngoing: boolean;
  activeRun: TowerActiveRun | null;
  endedRun: TowerEndedRun | null;
};
