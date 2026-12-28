import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  pgEnum,
  snakeCase,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { ListingStatus } from '../../common/types/listing-status.enum.js';
import gameConfig from '../../config/game.config.js';
import { id, timestamps } from './columns.helpers.js';
import { pokemon } from './pokemon.schema.js';
import { users } from './users.schema.js';

const { lookingForMaxLength } = gameConfig().trading;

export const listingStatusEnum = pgEnum('listing_status', ListingStatus);

export type TradeListing = typeof tradeListings.$inferSelect;
export type NewTradeListing = typeof tradeListings.$inferInsert;

export const tradeListings = snakeCase.table(
  'trade_listings',
  {
    id,
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    pokemonId: uuid()
      .notNull()
      .references(() => pokemon.id, { onDelete: 'cascade' }),
    lookingFor: varchar({ length: lookingForMaxLength }),
    status: listingStatusEnum().notNull().default(ListingStatus.Open),
    fee: integer().notNull(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    tradedAt: timestamp({ withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    check('trade_listings_fee_not_negative', sql`${table.fee} >= 0`),
    check(
      'trade_listings_traded_at_only_when_traded',
      sql`(${table.status} = 'traded') = (${table.tradedAt} is not null)`,
    ),
    index('trade_listings_status_expires_at_idx').on(
      table.status,
      table.expiresAt,
    ),
    index('trade_listings_user_id_status_idx').on(table.userId, table.status),
    index('trade_listings_pokemon_id_idx').on(table.pokemonId),
    index('trade_listings_traded_at_idx').on(table.tradedAt),
    uniqueIndex('trade_listings_pokemon_id_open_unique')
      .on(table.pokemonId)
      .where(sql`${table.status} = 'open'`),
  ],
);
