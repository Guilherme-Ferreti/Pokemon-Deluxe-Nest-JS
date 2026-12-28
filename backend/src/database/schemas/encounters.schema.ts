import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  pgEnum,
  smallint,
  snakeCase,
  uuid,
} from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-orm/zod';
import { Area } from '../../common/types/area.enum.js';
import gameConfig from '../../config/game.config.js';
import { id, timestamps } from './columns.helpers.js';
import { pokemonGenderEnum } from './species-evolutions.schema.js';
import { species } from './species.schema.js';
import { users } from './users.schema.js';

export const areaEnum = pgEnum('area', Area);

const { maxLevel } = gameConfig().pokemon;

export type Encounter = typeof encounters.$inferSelect;
export type NewEncounter = typeof encounters.$inferInsert;

export const encounters = snakeCase.table(
  'encounters',
  {
    id,
    userId: uuid()
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: 'cascade' }),
    area: areaEnum().notNull(),
    speciesId: uuid()
      .notNull()
      .references(() => species.id, { onDelete: 'cascade' }),
    level: smallint().notNull(),
    gender: pokemonGenderEnum().notNull(),
    isShiny: boolean().notNull().default(false),
    ...timestamps,
  },
  (table) => [
    check(
      'encounters_level_range',
      sql`${table.level} between 1 and ${sql.raw(String(maxLevel))}`,
    ),
  ],
);

export const encounterSchema = createSelectSchema(encounters);
