import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, isNull } from 'drizzle-orm';
import { notifications } from '../../../database/schemas/notifications.schema.js';
import type { Database } from '../../../database/types.js';

@Injectable()
export class NotificationsCountUnreadService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async countUnread(userId: string) {
    const unreadCount = await this.db.$count(
      notifications,
      and(eq(notifications.userId, userId), isNull(notifications.readAt)),
    );

    return { unreadCount };
  }
}
