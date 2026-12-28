import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, isNull } from 'drizzle-orm';
import { notifications } from '../../../database/schemas/notifications.schema.js';
import type { Database } from '../../../database/types.js';

@Injectable()
export class NotificationsMarkAllAsReadService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async markAllAsRead(userId: string) {
    await this.db
      .update(notifications)
      .set({ readAt: new Date() })
      .where(
        and(eq(notifications.userId, userId), isNull(notifications.readAt)),
      );
  }
}
