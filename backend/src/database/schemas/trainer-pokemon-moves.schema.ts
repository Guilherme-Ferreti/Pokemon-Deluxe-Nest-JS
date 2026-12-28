import {
  index,
  primaryKey,
  smallint,
  snakeCase,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';
import { moves } from './moves.schema.js';
import { trainerPokemon } from './trainer-pokemon.schema.js';

export type TrainerPokemonMove = typeof trainerPokemonMoves.$inferSelect;
export type NewTrainerPokemonMove = typeof trainerPokemonMoves.$inferInsert;

export const trainerPokemonMoves = snakeCase.table(
  'trainer_pokemon_moves',
  {
    trainerPokemonId: uuid()
      .notNull()
      .references(() => trainerPokemon.id, { onDelete: 'cascade' }),
    moveId: uuid()
      .notNull()
      .references(() => moves.id, { onDelete: 'cascade' }),
    slot: smallint().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.trainerPokemonId, table.moveId] }),
    unique('trainer_pokemon_moves_trainer_pokemon_id_slot_unique').on(
      table.trainerPokemonId,
      table.slot,
    ),
    index('trainer_pokemon_moves_move_id_idx').on(table.moveId),
  ],
);
