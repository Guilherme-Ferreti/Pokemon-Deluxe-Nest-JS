import type { PokemonGender, PokemonType } from '@/shared/lib/labels';

export type ListingStatus = 'open' | 'traded' | 'cancelled' | 'expired';

export type OfferStatus = 'pending' | 'accepted' | 'declined' | 'withdrawn';

export type TradingRules = {
  listingFee: number;
  listingDays: number;
  lookingForMaxLength: number;
  maxOfferPokemon: number;
  maxOfferItems: number;
};

export type TradedMove = {
  id: string;
  name: string;
  type: PokemonType;
  power: number | null;
  isZMove: boolean;
  isDynamaxMove: boolean;
};

export type TradedPokemonDetails = {
  id: string;
  name: string;
  gender: PokemonGender;
  isShiny: boolean;
  frontSprite: string | null;
  portrait: string | null;
  types: PokemonType[];
  level: number;
  boost: number;
  stats: { hp: number; attack: number; damageTaken: number };
  pokeball: { name: string; sprite: string | null };
  originalTrainerName: string | null;
  activeMoves: TradedMove[];
  knownMoves: TradedMove[];
};

export type TradedPokemon = {
  name: string;
  portrait: string | null;
  level: number;
  boost: number;
};

export type TradedItem = {
  itemType: string;
  itemId: string;
  name: string;
  sprite: string | null;
  quantity: number;
};

export type PokemonToList = {
  id: string;
  name: string;
  gender: PokemonGender;
  portrait: string | null;
  types: PokemonType[];
  level: number;
  boost: number;
};

export type TradeablePokemon = PokemonToList & {
  isLocked: boolean;
  isOnTradeHold: boolean;
  isLastInParty: boolean;
  isInBattle: boolean;
  isInTowerRun: boolean;
};

export type MarketListing = {
  id: string;
  expiresAt: string;
  pendingOfferCount: number;
  sellerId: string;
  sellerName: string;
  pokemon: TradedPokemonDetails;
};

export type TradeOffer = {
  id: string;
  status: OfferStatus;
  createdAt: string;
  isOwn: boolean;
  offererId: string;
  offererName: string;
  pokemon: TradedPokemonDetails[];
  items: TradedItem[];
};

export type TradeListing = MarketListing & {
  status: ListingStatus;
  lookingFor: string | null;
  fee: number;
  tradedAt: string | null;
  tradedToId: string | null;
  tradedTo: string | null;
  isSeller: boolean;
  canMakeOffer: boolean;
  offers: TradeOffer[];
};

export type OfferContents = {
  pokemon: TradedPokemon[];
  items: TradedItem[];
};

export type RecentTrade = {
  id: string;
  tradedAt: string;
  sellerId: string;
  sellerName: string;
  buyerId: string;
  buyerName: string;
  pokemon: TradedPokemon;
  offered: OfferContents;
};

export type FinishedListing = {
  kind: 'listing';
  id: string;
  status: Exclude<ListingStatus, 'open'>;
  fee: number;
  happenedAt: string;
  pokemon: TradedPokemon;
  tradedTo: string | null;
  offered: OfferContents | null;
};

export type FinishedOffer = {
  kind: 'offer';
  id: string;
  status: Exclude<OfferStatus, 'pending'>;
  listingStatus: ListingStatus;
  happenedAt: string;
  sellerName: string;
  pokemon: TradedPokemon;
  offered: OfferContents;
};

export type OpenListing = {
  id: string;
  expiresAt: string;
  pendingOfferCount: number;
  pokemon: TradedPokemon;
};

export type PendingOffer = {
  id: string;
  listingId: string;
  sellerName: string;
  pokemon: TradedPokemon;
  offered: OfferContents;
};

export type MyTrades = {
  listings: OpenListing[];
  offers: PendingOffer[];
  history: (FinishedListing | FinishedOffer)[];
};
