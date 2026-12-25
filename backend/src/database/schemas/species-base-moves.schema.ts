import { index, primaryKey, snakeCase, uuid } from 'drizzle-orm/pg-core';
import { moves } from './moves.schema.js';
import { species } from './species.schema.js';

export type SpeciesBaseMove = typeof speciesBaseMoves.$inferSelect;
export type NewSpeciesBaseMove = typeof speciesBaseMoves.$inferInsert;

export const speciesBaseMoves = snakeCase.table(
  'species_base_moves',
  {
    speciesId: uuid()
      .notNull()
      .references(() => species.id, {
        onDelete: 'cascade',
      }),
    moveId: uuid()
      .notNull()
      .references(() => moves.id, {
        onDelete: 'cascade',
      }),
  },
  (table) => [
    primaryKey({ columns: [table.speciesId, table.moveId] }),
    index('species_base_moves_move_id_idx').on(table.moveId),
  ],
);
