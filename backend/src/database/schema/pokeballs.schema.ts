import { sql } from 'drizzle-orm';
import {
  check,
  decimal,
  pgEnum,
  smallint,
  snakeCase,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { PokeballType } from '../../common/types/pokeball-type.enum.js';
import { timestamps } from './columns.helpers.js';

export const pokeballTypeEnum = pgEnum('pokeball_type', PokeballType);

export type Pokeball = typeof pokeballs.$inferSelect;
export type NewPokeball = typeof pokeballs.$inferInsert;

export const pokeballs = snakeCase.table(
  'pokeballs',
  {
    id: uuid()
      .primaryKey()
      .default(sql`uuidv7()`),
    slug: varchar({ length: 50 }).notNull().unique(),
    name: varchar({ length: 50 }).notNull(),
    description: varchar({ length: 255 }).notNull(),
    sprite: varchar({ length: 255 }),
    type: pokeballTypeEnum().notNull(),
    catchRateMultiplier: decimal({
      precision: 5,
      scale: 2,
      mode: 'number',
    }).notNull(),
    price: smallint(),
    ...timestamps,
  },
  (table) => [
    check(
      'pokeballs_catch_rate_multiplier_positive',
      sql`${table.catchRateMultiplier} > 0`,
    ),
    check('pokeballs_price_positive', sql`${table.price} > 0`),
  ],
);
