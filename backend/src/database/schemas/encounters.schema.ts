import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  jsonb,
  pgEnum,
  smallint,
  snakeCase,
  uuid,
} from 'drizzle-orm/pg-core';
import { Area } from '../../common/types/area.enum.js';
import type { EncounterTrainer } from '../../common/types/encounter-trainer.js';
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
    speciesId: uuid().references(() => species.id, { onDelete: 'cascade' }),
    level: smallint(),
    gender: pokemonGenderEnum(),
    isShiny: boolean().notNull().default(false),
    trainer: jsonb().$type<EncounterTrainer>(),
    ...timestamps,
  },
  (table) => [
    check(
      'encounters_level_range',
      sql`${table.level} between 1 and ${sql.raw(String(maxLevel))}`,
    ),
    check(
      'encounters_pokemon_or_trainer',
      sql`num_nonnulls(${table.speciesId}, ${table.level}, ${table.gender}) = case when ${table.trainer} is null then 3 else 0 end`,
    ),
  ],
);
