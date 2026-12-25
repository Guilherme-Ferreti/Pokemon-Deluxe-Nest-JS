import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  pgEnum,
  smallint,
  snakeCase,
  varchar,
} from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-orm/zod';
import { Ailment } from '../../common/types/ailment.enum.js';
import { MoveCategory } from '../../common/types/move-category.enum.js';
import { MoveDamageClass } from '../../common/types/move-damage-class.enum.js';
import { id, timestamps } from './columns.helpers.js';
import { generationEnum, pokemonTypeEnum } from './species.schema.js';

export const ailmentEnum = pgEnum('ailment', Ailment);
export const moveCategoryEnum = pgEnum('move_category', MoveCategory);
export const moveDamageClassEnum = pgEnum('move_damage_class', MoveDamageClass);

export type Move = typeof moves.$inferSelect;
export type NewMove = typeof moves.$inferInsert;

export const moves = snakeCase.table(
  'moves',
  {
    id,
    slug: varchar({ length: 50 }).notNull().unique(),
    name: varchar({ length: 50 }).notNull(),
    type: pokemonTypeEnum().notNull(),
    category: moveCategoryEnum().notNull(),
    damageClass: moveDamageClassEnum().notNull(),
    power: smallint(),
    accuracy: smallint().notNull(),
    pp: smallint().notNull(),
    ailment: ailmentEnum(),
    ailmentChance: smallint(),
    flinchChance: smallint(),
    minHits: smallint(),
    maxHits: smallint(),
    isZMove: boolean().notNull().default(false),
    isDynamaxMove: boolean().notNull().default(false),
    generation: generationEnum().notNull(),
    tmCode: varchar({ length: 5 }).notNull().unique(),
    ...timestamps,
  },
  (table) => [
    check('moves_power_positive', sql`${table.power} > 0`),
    check('moves_accuracy_range', sql`${table.accuracy} between 1 and 100`),
    check('moves_pp_positive', sql`${table.pp} > 0`),
    check(
      'moves_ailment_chance_range',
      sql`${table.ailmentChance} between 1 and 100`,
    ),
    check(
      'moves_flinch_chance_range',
      sql`${table.flinchChance} between 1 and 100`,
    ),
    check('moves_min_hits_positive', sql`${table.minHits} > 0`),
    check('moves_hits_order', sql`${table.minHits} <= ${table.maxHits}`),
    check(
      'moves_hits_both_or_neither',
      sql`(${table.minHits} is null) = (${table.maxHits} is null)`,
    ),
    index('moves_name_idx').on(table.name),
  ],
);

export const moveSchema = createSelectSchema(moves);
