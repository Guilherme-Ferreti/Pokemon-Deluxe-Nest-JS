import {
  check,
  index,
  pgEnum,
  smallint,
  snakeCase,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-orm/zod';
import { id, timestamps } from './columns.helpers.js';
import { species } from './species.schema.js';
import { evolutionItems } from './evolutions-items.schema.js';
import { sql } from 'drizzle-orm';
import { PokemonGender } from '../../common/types/pokemon-gender.enum.js';

export const pokemonGenderEnum = pgEnum('pokemon_gender', PokemonGender);

export type SpeciesEvolution = typeof speciesEvolutions.$inferSelect;
export type NewSpeciesEvolution = typeof speciesEvolutions.$inferInsert;

export const speciesEvolutions = snakeCase.table(
  'species_evolutions',
  {
    id,
    fromSpeciesId: uuid()
      .notNull()
      .references(() => species.id, {
        onDelete: 'cascade',
      }),
    intoSpeciesId: uuid()
      .notNull()
      .references(() => species.id, {
        onDelete: 'cascade',
      }),
    evolutionItemId: uuid().references(() => evolutionItems.id),
    minLevel: smallint(),
    gender: pokemonGenderEnum(),
    ...timestamps,
  },
  (table) => [
    unique('species_evolutions_from_into_species_unique').on(
      table.fromSpeciesId,
      table.intoSpeciesId,
    ),
    index('species_evolutions_into_species_id_idx').on(table.intoSpeciesId),
    check('species_evolutions_min_level_positive', sql`${table.minLevel} > 0`),
  ],
);

export const speciesEvolutionSchema = createSelectSchema(speciesEvolutions);
