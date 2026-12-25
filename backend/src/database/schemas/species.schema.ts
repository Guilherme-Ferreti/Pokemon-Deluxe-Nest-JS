import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  jsonb,
  pgEnum,
  smallint,
  snakeCase,
  varchar,
} from 'drizzle-orm/pg-core';
import { PokemonType } from '../../common/types/pokemon-type.enum.js';
import { SpeciesSprites } from '../../common/types/species-sprites.js';
import { SpeciesPortraits } from '../../common/types/species-portraits.js';
import { SpeciesTrait } from '../../common/types/species-trait.enum.js';
import { Generation } from '../../common/types/generation.enum.js';
import { GenderRate } from '../../common/types/gender-rate.enum.js';
import gameConfig from '../../config/game.config.js';
import { id, timestamps } from './columns.helpers.js';
import { createSelectSchema } from 'drizzle-orm/zod';
import z from 'zod';

export const pokemonTypeEnum = pgEnum('pokemon_type', PokemonType);
export const generationEnum = pgEnum('generation', Generation);
export const genderRateEnum = pgEnum('gender_rate', GenderRate);

const { maxLevel } = gameConfig().pokemon;

export type Species = typeof species.$inferSelect;
export type NewSpecies = typeof species.$inferInsert;

export const species = snakeCase.table(
  'species',
  {
    id,
    slug: varchar({ length: 50 }).notNull().unique(),
    name: varchar({ length: 50 }).notNull(),
    types: pokemonTypeEnum().array().notNull(),
    pokedexNumber: smallint().notNull(),
    pokedexOrder: smallint().notNull().unique(),
    genus: varchar({ length: 100 }).notNull(),
    textEntry: varchar({ length: 255 }).notNull(),
    sprites: jsonb().$type<SpeciesSprites>().notNull(),
    portraits: jsonb().$type<SpeciesPortraits>().notNull(),
    traits: jsonb().$type<SpeciesTrait[]>().notNull().default([]),
    generation: generationEnum().notNull(),
    catchRate: smallint(),
    genderRate: genderRateEnum().notNull(),
    eggObtainable: boolean().notNull().default(false),
    evolutionStage: smallint().notNull().default(1),
    wildMinLevel: smallint(),
    wildMaxLevel: smallint(),
    ...timestamps,
  },
  (table) => [
    check(
      'species_types_count',
      sql`cardinality(${table.types}) between 1 and 2`,
    ),
    check('species_pokedex_number_positive', sql`${table.pokedexNumber} > 0`),
    check('species_pokedex_order_positive', sql`${table.pokedexOrder} > 0`),
    check(
      'species_catch_rate_range',
      sql`${table.catchRate} between 1 and 255`,
    ),
    check('species_evolution_stage_positive', sql`${table.evolutionStage} > 0`),
    check(
      'species_wild_min_level_range',
      sql`${table.wildMinLevel} between 1 and ${sql.raw(String(maxLevel))}`,
    ),
    check(
      'species_wild_max_level_range',
      sql`${table.wildMaxLevel} between 1 and ${sql.raw(String(maxLevel))}`,
    ),
    check(
      'species_wild_levels_order',
      sql`${table.wildMinLevel} <= ${table.wildMaxLevel}`,
    ),
    check(
      'species_wild_levels_both_or_neither',
      sql`(${table.wildMinLevel} is null) = (${table.wildMaxLevel} is null)`,
    ),
    index('species_name_idx').on(table.name),
  ],
);

export const speciesSchema = createSelectSchema(species, {
  sprites: z.object({
    backDefault: z.string().nullable(),
    backFemale: z.string().nullable(),
    backShiny: z.string().nullable(),
    backShinyFemale: z.string().nullable(),
    frontDefault: z.string().nullable(),
    frontFemale: z.string().nullable(),
    frontShiny: z.string().nullable(),
    frontShinyFemale: z.string().nullable(),
  }),
  portraits: z.object({
    regular: z.string().nullable(),
    shiny: z.string().nullable(),
  }),
  traits: z.array(z.enum(SpeciesTrait)),
});
