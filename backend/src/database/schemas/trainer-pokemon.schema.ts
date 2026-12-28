import {
  boolean,
  index,
  smallint,
  snakeCase,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';
import { id } from './columns.helpers.js';
import { pokemonGenderEnum } from './species-evolutions.schema.js';
import { species } from './species.schema.js';
import { trainers } from './trainers.schema.js';

export type TrainerPokemon = typeof trainerPokemon.$inferSelect;
export type NewTrainerPokemon = typeof trainerPokemon.$inferInsert;

export const trainerPokemon = snakeCase.table(
  'trainer_pokemon',
  {
    id,
    trainerId: uuid()
      .notNull()
      .references(() => trainers.id, { onDelete: 'cascade' }),
    speciesId: uuid()
      .notNull()
      .references(() => species.id, { onDelete: 'cascade' }),
    level: smallint().notNull(),
    boost: smallint().notNull().default(0),
    isShiny: boolean().notNull().default(false),
    gender: pokemonGenderEnum().notNull(),
    position: smallint().notNull(),
  },
  (table) => [
    unique('trainer_pokemon_trainer_id_position_unique').on(
      table.trainerId,
      table.position,
    ),
    index('trainer_pokemon_species_id_idx').on(table.speciesId),
  ],
);
