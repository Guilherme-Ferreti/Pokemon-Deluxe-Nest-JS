import { sql } from 'drizzle-orm';
import {
  check,
  primaryKey,
  smallint,
  snakeCase,
  uuid,
} from 'drizzle-orm/pg-core';
import gameConfig from '../../config/game.config.js';
import { inventoryItemTypeEnum } from './inventory-items.schema.js';
import { tradeOffers } from './trade-offers.schema.js';

const { maxStack } = gameConfig().inventory;

export type TradeOfferItem = typeof tradeOfferItems.$inferSelect;
export type NewTradeOfferItem = typeof tradeOfferItems.$inferInsert;

export const tradeOfferItems = snakeCase.table(
  'trade_offer_items',
  {
    offerId: uuid()
      .notNull()
      .references(() => tradeOffers.id, { onDelete: 'cascade' }),
    itemType: inventoryItemTypeEnum().notNull(),
    itemId: uuid().notNull(),
    quantity: smallint().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.offerId, table.itemType, table.itemId] }),
    check(
      'trade_offer_items_quantity_range',
      sql`${table.quantity} between 1 and ${sql.raw(String(maxStack))}`,
    ),
  ],
);
