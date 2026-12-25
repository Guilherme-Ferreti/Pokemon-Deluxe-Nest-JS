import { sql } from 'drizzle-orm';
import {
  check,
  index,
  primaryKey,
  smallint,
  snakeCase,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';
import gameConfig from '../../config/game.config.js';
import { moves } from './moves.schema.js';
import { pokemon } from './pokemon.schema.js';

const { maxActiveMoves } = gameConfig().pokemon;

export type PokemonMove = typeof pokemonMoves.$inferSelect;
export type NewPokemonMove = typeof pokemonMoves.$inferInsert;

export const pokemonMoves = snakeCase.table(
  'pokemon_moves',
  {
    pokemonId: uuid()
      .notNull()
      .references(() => pokemon.id, {
        onDelete: 'cascade',
      }),
    moveId: uuid()
      .notNull()
      .references(() => moves.id, {
        onDelete: 'cascade',
      }),
    slot: smallint(),
  },
  (table) => [
    primaryKey({ columns: [table.pokemonId, table.moveId] }),
    unique('pokemon_moves_pokemon_id_slot_unique').on(
      table.pokemonId,
      table.slot,
    ),
    index('pokemon_moves_move_id_idx').on(table.moveId),
    check(
      'pokemon_moves_slot_range',
      sql`${table.slot} between 1 and ${sql.raw(String(maxActiveMoves))}`,
    ),
  ],
);
