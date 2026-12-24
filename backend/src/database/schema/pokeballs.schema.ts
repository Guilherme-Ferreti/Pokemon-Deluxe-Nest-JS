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

export const typeEnum = pgEnum('type', PokeballType);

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
    type: typeEnum().notNull(),
    catchRate: decimal({ precision: 5, scale: 2 }).notNull(),
    price: smallint(),
  },
  (table) => [
    check('pokeballs_catch_rate_positive', sql`${table.catchRate} > 0`),
    check('pokeballs_price_positive', sql`${table.price} > 0`),
  ],
);
