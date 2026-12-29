import type { MarketListing } from '@/app/trading/types/trade';
import type { Region } from '@/shared/lib/labels';

export type PlayerSummary = {
  id: string;
  username: string;
  joinedAt: string;
  pokedexPercentage: number;
};

export type RegionProgress = {
  region: Region;
  badges: { name: string; isEarned: boolean }[];
  hasBeatenEliteFour: boolean;
  isChampion: boolean;
};

export type PlayerProfile = PlayerSummary & {
  isOwnProfile: boolean;
  pokedexCount: number;
  speciesCount: number;
  shinyCount: number;
  bestTowerFloor: number;
  regions: RegionProgress[];
  listings: MarketListing[];
};
