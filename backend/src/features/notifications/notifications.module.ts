import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { NotificationsListener } from './listeners/notifications.listener.js';
import { NotificationsController } from './notifications.controller.js';
import { NotificationsCountUnreadService } from './services/notifications-count-unread.service.js';
import { NotificationsListService } from './services/notifications-list.service.js';
import { NotificationsMarkAllAsReadService } from './services/notifications-mark-all-as-read.service.js';
import { NotificationsNotifyTraderService } from './services/notifications-notify-trader.service.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig)],
  controllers: [NotificationsController],
  providers: [
    NotificationsListService,
    NotificationsCountUnreadService,
    NotificationsMarkAllAsReadService,
    NotificationsNotifyTraderService,
    NotificationsListener,
  ],
})
export class NotificationsModule {}
