import { check, smallint, snakeCase, varchar } from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-orm/zod';
import { id, timestamps } from './columns.helpers.js';
import { sql } from 'drizzle-orm';

export type EvolutionItem = typeof evolutionItems.$inferSelect;
export type NewEvolutionItem = typeof evolutionItems.$inferInsert;

export const evolutionItems = snakeCase.table(
  'evolution_items',
  {
    id,
    slug: varchar({ length: 50 }).notNull().unique(),
    name: varchar({ length: 50 }).notNull(),
    description: varchar({ length: 255 }).notNull(),
    sprite: varchar({ length: 255 }),
    price: smallint(),
    ...timestamps,
  },
  (table) => [check('evolution_items_price_positive', sql`${table.price} > 0`)],
);

export const evolutionItemSchema = createSelectSchema(evolutionItems);
