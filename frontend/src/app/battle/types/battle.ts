import type {
  Ailment,
  Area,
  PokemonGender,
  PokemonType,
  Region,
} from '@/shared/lib/labels';

export type BattleType =
  'wild' | 'trainer' | 'gym' | 'elite-four' | 'battle-tower';

export type BattleStatus = 'ongoing' | 'won' | 'lost' | 'forfeited' | 'caught';

export type BattleLogKind =
  'move' | 'damage' | 'detail' | 'info' | 'event' | 'result';

export type BattleAilment = Exclude<Ailment, 'confusion' | 'unknown'>;

export type BattleMove = {
  id: string;
  slot: number;
  name: string;
  type: PokemonType;
  power: number | null;
  isZMove: boolean;
  isDynamaxMove: boolean;
};

export type BattlePokemon = {
  name: string;
  gender: PokemonGender;
  isShiny: boolean;
  level: number;
  portrait: string | null;
  sprite: string | null;
  types: PokemonType[];
  ailment: BattleAilment | null;
  currentHp: number;
  maxHp: number;
  isFainted: boolean;
  statMultipliers: { hp: number; attack: number; damageTaken: number };
  moves: BattleMove[];
};

export type BattleTeamMember = BattlePokemon & { isActive: boolean };

export type BattleOpponentTeamMember =
  | (BattleTeamMember & { isRevealed: true })
  | { isActive: false; isRevealed: false };

export type BattleLogEntry = {
  kind: BattleLogKind;
  text: string;
  moveName: string | null;
};

export type BattleLogTurn = {
  turn: number;
  isEnd: boolean;
  entries: BattleLogEntry[];
};

export type BattlePokeball = {
  id: string;
  slug: string;
  name: string;
  sprite: string | null;
  quantity: number;
  multiplier: number;
  isBoosted: boolean;
};

export type BattleExperienceGain = {
  name: string;
  portrait: string | null;
  gender: PokemonGender;
  earnedExperience: number;
  levelBefore: number;
  levelAfter: number;
  isFromExperienceShare: boolean;
  isAtMaxLevel: boolean;
};

export type BattlePayout = { amount: number; fullAmount: number };

export type BattleGym = {
  region: Region;
  position: number;
  type: PokemonType | null;
  badge: {
    name: string;
    earnedCount: number;
    totalCount: number;
    isNew: boolean;
  } | null;
};

export type BattleEliteFourRun = {
  region: Region;
  status: 'active' | 'won' | 'lost' | 'quit';
  championPrize: number;
  battleNumber: number;
  steps: { name: string; isBeaten: boolean; isCurrent: boolean }[];
};

export type BattleTowerRun = {
  floor: number;
  topFloor: number;
  isActive: boolean;
  hasBattleEndedRun: boolean;
  isCheckpointCleared: boolean;
  floorBattlePoints: number;
  floorsClimbed: number;
  battlePointsEarned: number;
  nextCheckpoint: number;
  isNewBest: boolean;
};

export type Battle = {
  id: string;
  type: BattleType;
  status: BattleStatus;
  turn: number;
  area: Area | null;
  isAwaitingSendOut: boolean;
  log: BattleLogTurn[];
  team: BattleTeamMember[];
  opponent: BattlePokemon;
  opponentTeam: BattleOpponentTeamMember[];
  trainer: { name: string; shortName: string } | null;
  gym: BattleGym | null;
  eliteFourRun: BattleEliteFourRun | null;
  towerRun: BattleTowerRun | null;
  payout: BattlePayout | null;
  pokeballs: BattlePokeball[];
  experienceGains: BattleExperienceGain[];
  caughtPokemon: {
    id: string;
    inParty: boolean;
    pokeballName: string;
  } | null;
};
