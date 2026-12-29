import type { MissionDifficulty } from '@/app/missions/types/missions';

export type Waiting = {
  isNewPlayer: boolean;
  battle: { type: string; opponentName: string } | null;
  eggsToHatch: number;
  pokemonToCatch: number;
  rewardsToClaim: number;
  listingsWithOffers: {
    id: string;
    pokemonName: string;
    offerCount: number;
    latestOffererName: string;
  }[];
  towerFloor: number | null;
};

export type DailyMissions = {
  missions: {
    id: string;
    difficulty: MissionDifficulty;
    description: string;
    progress: number;
    target: number;
    isCompleted: boolean;
  }[];
  resetsAt: string;
  streak: number;
};

export type LatestCapture = {
  id: string;
  level: number;
  source: 'wild' | 'egg';
  capturedAt: string;
  playerId: string;
  playerName: string;
  pokemonName: string;
  portrait: string | null;
};
