import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, isNull } from 'drizzle-orm';
import { notifications } from '../../../../database/schemas/notifications.schema.js';
import type { Database } from '../../../../database/types.js';
import { CountUnreadQuery } from './count-unread.query.js';

@QueryHandler(CountUnreadQuery)
export class CountUnreadHandler implements IQueryHandler<CountUnreadQuery> {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async execute({ userId }: CountUnreadQuery) {
    const unreadCount = await this.db.$count(
      notifications,
      and(eq(notifications.userId, userId), isNull(notifications.readAt)),
    );

    return { unreadCount };
  }
}
