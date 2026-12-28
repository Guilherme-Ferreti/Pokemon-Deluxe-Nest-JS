import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import { desc, eq } from 'drizzle-orm';
import gameConfig from '../../../config/game.config.js';
import { notifications } from '../../../database/schemas/notifications.schema.js';
import type { Database } from '../../../database/types.js';
import { NotificationsCountUnreadService } from './notifications-count-unread.service.js';

@Injectable()
export class NotificationsListService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly notificationsCountUnreadService: NotificationsCountUnreadService,
  ) {}

  /** The unread ones can be more than the latest that are listed. */
  async listNotifications(userId: string) {
    const [latest, { unreadCount }] = await Promise.all([
      this.listLatest(userId),
      this.notificationsCountUnreadService.countUnread(userId),
    ]);

    return { notifications: latest, unreadCount };
  }

  private listLatest(userId: string) {
    return this.db
      .select({
        id: notifications.id,
        data: notifications.data,
        readAt: notifications.readAt,
        createdAt: notifications.createdAt,
      })
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt), desc(notifications.id))
      .limit(this.game.notifications.listSize);
  }
}
