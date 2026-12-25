import { sql } from 'drizzle-orm';
import {
  check,
  index,
  pgEnum,
  smallint,
  snakeCase,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';
import { InventoryItemType } from '../../common/types/inventory-item-type.enum.js';
import gameConfig from '../../config/game.config.js';
import { id, timestamps } from './columns.helpers.js';
import { users } from './users.schema.js';

const { maxStack } = gameConfig().inventory;

export const inventoryItemTypeEnum = pgEnum(
  'inventory_item_type',
  InventoryItemType,
);

export type InventoryItem = typeof inventoryItems.$inferSelect;
export type NewInventoryItem = typeof inventoryItems.$inferInsert;

export const inventoryItems = snakeCase.table(
  'inventory_items',
  {
    id,
    userId: uuid()
      .notNull()
      .references(() => users.id, {
        onDelete: 'cascade',
      }),
    itemType: inventoryItemTypeEnum().notNull(),
    itemId: uuid().notNull(),
    quantity: smallint().notNull().default(0),
    ...timestamps,
  },
  (table) => [
    unique('inventory_items_user_id_item_type_item_id_unique').on(
      table.userId,
      table.itemType,
      table.itemId,
    ),
    index('inventory_items_item_type_item_id_idx').on(
      table.itemType,
      table.itemId,
    ),
    check(
      'inventory_items_quantity_range',
      sql`${table.quantity} between 0 and ${sql.raw(String(maxStack))}`,
    ),
  ],
);
