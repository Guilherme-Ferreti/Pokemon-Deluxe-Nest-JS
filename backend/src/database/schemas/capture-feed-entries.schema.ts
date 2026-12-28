import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  pgEnum,
  smallint,
  snakeCase,
  uuid,
} from 'drizzle-orm/pg-core';
import { CatchSource } from '../../common/types/catch-source.enum.js';
import gameConfig from '../../config/game.config.js';
import { id, timestamps } from './columns.helpers.js';
import { species } from './species.schema.js';
import { users } from './users.schema.js';

const { maxLevel } = gameConfig().pokemon;

export const catchSourceEnum = pgEnum('catch_source', CatchSource);

export type NewCaptureFeedEntry = typeof captureFeedEntries.$inferInsert;

/** Keeps the Pokémon as it was caught, whatever happens to it later. */
export const captureFeedEntries = snakeCase.table(
  'capture_feed_entries',
  {
    id,
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    speciesId: uuid()
      .notNull()
      .references(() => species.id, { onDelete: 'cascade' }),
    level: smallint().notNull(),
    isShiny: boolean().notNull(),
    source: catchSourceEnum().notNull(),
    createdAt: timestamps.createdAt,
  },
  (table) => [
    check(
      'capture_feed_entries_level_range',
      sql`${table.level} between 1 and ${sql.raw(String(maxLevel))}`,
    ),
    index('capture_feed_entries_created_at_idx').on(table.createdAt),
  ],
);
