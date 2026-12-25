import { pgEnum, snakeCase, varchar } from 'drizzle-orm/pg-core';
import { SpecialItemCategory } from '../../common/types/special-item-category.enum.js';
import { id, timestamps } from './columns.helpers.js';

export const specialItemCategoryEnum = pgEnum(
  'special_item_category',
  SpecialItemCategory,
);

export type SpecialItem = typeof specialItems.$inferSelect;
export type NewSpecialItem = typeof specialItems.$inferInsert;

export const specialItems = snakeCase.table('special_items', {
  id,
  slug: varchar({ length: 50 }).notNull().unique(),
  name: varchar({ length: 50 }).notNull(),
  description: varchar({ length: 255 }).notNull(),
  sprite: varchar({ length: 255 }),
  category: specialItemCategoryEnum().notNull(),
  ...timestamps,
});
