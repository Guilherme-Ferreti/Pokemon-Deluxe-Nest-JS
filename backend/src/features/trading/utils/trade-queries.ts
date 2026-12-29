import { type AnyColumn, sql } from 'drizzle-orm';
import { OfferStatus } from '../../../common/types/offer-status.enum.js';
import type gameConfig from '../../../config/game.config.js';
import { tradeOffers } from '../../../database/schemas/trade-offers.schema.js';
import { describeStats } from '../../pokemon/mechanics/stats.js';

export const PLAYER_COLUMNS = { id: true, name: true } as const;

const MOVE_COLUMNS = {
  id: true,
  name: true,
  type: true,
  power: true,
  isZMove: true,
  isDynamaxMove: true,
} as const;

/** Everything a player can see about a Pokémon in a trade. */
export const POKEMON_DETAILS = {
  columns: { id: true, gender: true, isShiny: true, level: true, boost: true },
  with: {
    species: {
      columns: { name: true, types: true, sprites: true, portraits: true },
    },
    pokeball: { columns: { name: true, sprite: true } },
    originalUser: { columns: { name: true } },
    pokemonMoves: {
      columns: { slot: true },
      with: { move: { columns: MOVE_COLUMNS } },
    },
  },
} as const;

export const POKEMON_SUMMARY = {
  columns: { isShiny: true, level: true, boost: true },
  with: { species: { columns: { name: true, portraits: true } } },
} as const;

const ITEM_COLUMNS = { name: true, sprite: true } as const;

export const ITEM_STACK = {
  columns: { itemType: true, itemId: true, quantity: true },
  with: {
    pokeball: { columns: ITEM_COLUMNS },
    evolutionItem: { columns: ITEM_COLUMNS },
    tm: {
      columns: {
        slug: true,
        name: true,
        type: true,
        power: true,
        tmCode: true,
      },
    },
    specialItem: { columns: ITEM_COLUMNS },
  },
} as const;

export const countPendingOffers = (listingId: AnyColumn) =>
  sql<number>`(select count(*)::int from ${tradeOffers} where ${tradeOffers.listingId} = ${listingId} and ${tradeOffers.status} = ${OfferStatus.Pending})`;

export const MARKET_LISTING = {
  columns: { id: true, expiresAt: true },
  with: {
    user: { columns: PLAYER_COLUMNS },
    pokemon: POKEMON_DETAILS,
  },
  extras: {
    pendingOfferCount: ({ id }: { id: AnyColumn }) => countPendingOffers(id),
  },
} as const;

type PokemonStrength = Parameters<typeof describeStats>[0];

export function withStats<T extends PokemonStrength>(
  pokemon: T,
  config: ReturnType<typeof gameConfig>['pokemon'],
) {
  const { hp, attack, damageTaken } = describeStats(pokemon, config);

  return {
    ...pokemon,
    stats: {
      hp: hp.value,
      attack: attack.value,
      damageTaken: damageTaken.value,
    },
  };
}
