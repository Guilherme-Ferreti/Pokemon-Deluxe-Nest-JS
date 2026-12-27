import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  integer,
  smallint,
  snakeCase,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-orm/zod';
import gameConfig from '../../config/game.config.js';
import { id, timestamps } from './columns.helpers.js';
import { pokeballs } from './pokeballs.schema.js';
import { pokemonGenderEnum } from './species-evolutions.schema.js';
import { species } from './species.schema.js';
import { users } from './users.schema.js';

const {
  user: { maxPartySize },
  pokemon: { maxLevel, maxBoost },
} = gameConfig();

export type Pokemon = typeof pokemon.$inferSelect;
export type NewPokemon = typeof pokemon.$inferInsert;

export const pokemon = snakeCase.table(
  'pokemon',
  {
    id,
    userId: uuid()
      .notNull()
      .references(() => users.id, {
        onDelete: 'cascade',
      }),
    originalUserId: uuid().references(() => users.id, {
      onDelete: 'set null',
    }),
    speciesId: uuid()
      .notNull()
      .references(() => species.id),
    level: smallint().notNull().default(1),
    experience: integer().notNull().default(0),
    boost: smallint().notNull().default(0),
    inParty: boolean().notNull().default(false),
    partyPosition: smallint(),
    isShiny: boolean().notNull().default(false),
    isLocked: boolean().notNull().default(false),
    isOnTradeHold: boolean().notNull().default(false),
    gender: pokemonGenderEnum().notNull(),
    pokeballId: uuid()
      .notNull()
      .references(() => pokeballs.id),
    caughtAt: timestamp({ withTimezone: true }).notNull(),
    ...timestamps,
  },
  (table) => [
    check(
      'pokemon_level_range',
      sql`${table.level} between 1 and ${sql.raw(String(maxLevel))}`,
    ),
    check('pokemon_experience_not_negative', sql`${table.experience} >= 0`),
    check(
      'pokemon_boost_range',
      sql`${table.boost} between 0 and ${sql.raw(String(maxBoost))}`,
    ),
    check(
      'pokemon_party_position_range',
      sql`${table.partyPosition} between 1 and ${sql.raw(String(maxPartySize))}`,
    ),
    check(
      'pokemon_party_position_only_in_party',
      sql`${table.inParty} = (${table.partyPosition} is not null)`,
    ),
    index('pokemon_user_id_in_party_party_position_idx').on(
      table.userId,
      table.inParty,
      table.partyPosition,
    ),
    index('pokemon_user_id_species_id_is_shiny_idx').on(
      table.userId,
      table.speciesId,
      table.isShiny,
    ),
    index('pokemon_species_id_is_shiny_idx').on(table.speciesId, table.isShiny),
    index('pokemon_original_user_id_idx').on(table.originalUserId),
  ],
);

export const pokemonSchema = createSelectSchema(pokemon);
