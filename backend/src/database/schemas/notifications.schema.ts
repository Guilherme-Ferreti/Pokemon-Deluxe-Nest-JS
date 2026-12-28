import { sql } from 'drizzle-orm';
import { index, jsonb, snakeCase, timestamp, uuid } from 'drizzle-orm/pg-core';
import type { NotificationData } from '../../common/types/notification-data.js';
import { id, timestamps } from './columns.helpers.js';
import { users } from './users.schema.js';

export type NewNotification = typeof notifications.$inferInsert;

export const notifications = snakeCase.table(
  'notifications',
  {
    id,
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    data: jsonb().$type<NotificationData>().notNull(),
    readAt: timestamp({ withTimezone: true }),
    createdAt: timestamps.createdAt,
  },
  (table) => [
    index('notifications_user_id_created_at_idx').on(
      table.userId,
      table.createdAt,
    ),
    index('notifications_user_id_unread_idx')
      .on(table.userId)
      .where(sql`${table.readAt} is null`),
  ],
);
