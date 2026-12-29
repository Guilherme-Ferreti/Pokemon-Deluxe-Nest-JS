import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import gameConfig from '../../config/game.config.js';
import { NotificationsListener } from './listeners/notifications.listener.js';
import { NotificationsController } from './controllers/notifications.controller.js';
import { CountUnreadHandler } from './queries/count-unread/count-unread.handler.js';
import { ListNotificationsHandler } from './queries/list-notifications/list-notifications.handler.js';
import { MarkAllAsReadHandler } from './commands/mark-all-as-read/mark-all-as-read.handler.js';
import { NotificationsNotifyTraderService } from './services/notifications-notify-trader.service.js';

@Module({
  imports: [ConfigModule.forFeature(gameConfig)],
  controllers: [NotificationsController],
  providers: [
    ListNotificationsHandler,
    CountUnreadHandler,
    MarkAllAsReadHandler,
    NotificationsNotifyTraderService,
    NotificationsListener,
  ],
})
export class NotificationsModule {}
