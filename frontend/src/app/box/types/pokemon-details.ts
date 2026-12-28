import type { PokemonGender, PokemonType } from '@/shared/lib/labels';

export type PokemonMove = {
  id: string;
  name: string;
  type: PokemonType;
  power: number | null;
  isZMove: boolean;
  isDynamaxMove: boolean;
};

export type KnownMove = PokemonMove & {
  slot: number | null;
  hasStab: boolean;
};

export type OwnedTm = PokemonMove & {
  tmName: string;
  quantity: number;
  isKnown: boolean;
  isLevelTooLow: boolean;
};

export type PokemonStat = {
  value: number;
  base: number;
  boostMultiplier: number;
  shinyMultiplier: number | null;
};

export type EvolutionOption = {
  id: string;
  name: string;
  portrait: string | null;
  minLevel: number | null;
  gender: PokemonGender | null;
  evolutionItem: { name: string; sprite: string | null } | null;
  isAllowed: boolean;
};

export type BoostResult = {
  stonesUsed: number;
  successes: number;
  failures: number;
  boostBefore: number;
  boostAfter: number;
};

export type PokemonDetails = {
  id: string;
  name: string;
  gender: PokemonGender;
  isShiny: boolean;
  frontSprite: string | null;
  portrait: string | null;
  level: number;
  boost: number;
  experience: { current: number; needed: number } | null;
  caughtAt: string;
  isLocked: boolean;
  isOnTradeHold: boolean;
  inParty: boolean;
  isLastInParty: boolean;
  isInTowerRun: boolean;
  openListingId: string | null;
  species: { slug: string; types: PokemonType[] };
  pokeball: { name: string; sprite: string | null };
  stats: {
    hp: PokemonStat;
    attack: PokemonStat;
    damageTaken: PokemonStat;
  };
  knownMoves: KnownMove[];
  maxActiveMoves: number;
  evolutionOptions: EvolutionOption[];
  tms: OwnedTm[];
  boostStones: {
    quantity: number;
    failureChance: number | null;
    maxBoost: number;
  };
};
