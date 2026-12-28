import { sql } from 'drizzle-orm';
import {
  index,
  pgEnum,
  snakeCase,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { OfferStatus } from '../../common/types/offer-status.enum.js';
import { id, timestamps } from './columns.helpers.js';
import { tradeListings } from './trade-listings.schema.js';
import { users } from './users.schema.js';

export const offerStatusEnum = pgEnum('offer_status', OfferStatus);

export type TradeOffer = typeof tradeOffers.$inferSelect;
export type NewTradeOffer = typeof tradeOffers.$inferInsert;

export const tradeOffers = snakeCase.table(
  'trade_offers',
  {
    id,
    listingId: uuid()
      .notNull()
      .references(() => tradeListings.id, { onDelete: 'cascade' }),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    status: offerStatusEnum().notNull().default(OfferStatus.Pending),
    ...timestamps,
  },
  (table) => [
    index('trade_offers_listing_id_status_idx').on(
      table.listingId,
      table.status,
    ),
    index('trade_offers_user_id_status_idx').on(table.userId, table.status),
    uniqueIndex('trade_offers_listing_id_user_id_pending_unique')
      .on(table.listingId, table.userId)
      .where(sql`${table.status} = 'pending'`),
    uniqueIndex('trade_offers_listing_id_accepted_unique')
      .on(table.listingId)
      .where(sql`${table.status} = 'accepted'`),
  ],
);
