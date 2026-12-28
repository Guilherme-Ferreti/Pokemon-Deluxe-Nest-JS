import { index, primaryKey, snakeCase, uuid } from 'drizzle-orm/pg-core';
import { pokemon } from './pokemon.schema.js';
import { tradeOffers } from './trade-offers.schema.js';

export type TradeOfferPokemon = typeof tradeOfferPokemon.$inferSelect;
export type NewTradeOfferPokemon = typeof tradeOfferPokemon.$inferInsert;

export const tradeOfferPokemon = snakeCase.table(
  'trade_offer_pokemon',
  {
    offerId: uuid()
      .notNull()
      .references(() => tradeOffers.id, { onDelete: 'cascade' }),
    pokemonId: uuid()
      .notNull()
      .references(() => pokemon.id, { onDelete: 'cascade' }),
  },
  (table) => [
    primaryKey({ columns: [table.offerId, table.pokemonId] }),
    index('trade_offer_pokemon_pokemon_id_idx').on(table.pokemonId),
  ],
);
