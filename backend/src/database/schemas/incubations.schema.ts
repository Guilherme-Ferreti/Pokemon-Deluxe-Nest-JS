import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  smallint,
  snakeCase,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import gameConfig from '../../config/game.config.js';
import { id, timestamps } from './columns.helpers.js';
import { pokemonGenderEnum } from './species-evolutions.schema.js';
import { species } from './species.schema.js';
import { users } from './users.schema.js';

const { maxIncubators } = gameConfig().user;

export type Incubation = typeof incubations.$inferSelect;
export type NewIncubation = typeof incubations.$inferInsert;

export const incubations = snakeCase.table(
  'incubations',
  {
    id,
    userId: uuid()
      .notNull()
      .references(() => users.id, {
        onDelete: 'cascade',
      }),
    incubatorIndex: smallint().notNull(),
    speciesId: uuid()
      .notNull()
      .references(() => species.id, {
        onDelete: 'cascade',
      }),
    gender: pokemonGenderEnum().notNull(),
    isShiny: boolean().notNull().default(false),
    readyToHatchAt: timestamp({ withTimezone: true }).notNull(),
    hatchedAt: timestamp({ withTimezone: true }),
    caughtAt: timestamp({ withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    check(
      'incubations_incubator_index_range',
      sql`${table.incubatorIndex} between 1 and ${sql.raw(String(maxIncubators))}`,
    ),
    index('incubations_user_id_incubator_index_idx').on(
      table.userId,
      table.incubatorIndex,
    ),
    uniqueIndex('incubations_user_id_incubator_index_active_unique')
      .on(table.userId, table.incubatorIndex)
      .where(sql`${table.caughtAt} is null`),
  ],
);
