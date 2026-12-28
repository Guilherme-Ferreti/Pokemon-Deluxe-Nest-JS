import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../auth/session-auth.provider.js';
import { countUnreadResponseSchema } from './schemas/count-unread-response.schema.js';
import { listNotificationsResponseSchema } from './schemas/list-notifications-response.schema.js';
import { NotificationsCountUnreadService } from './services/notifications-count-unread.service.js';
import { NotificationsListService } from './services/notifications-list.service.js';
import { NotificationsMarkAllAsReadService } from './services/notifications-mark-all-as-read.service.js';

@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly notificationsListService: NotificationsListService,
    private readonly notificationsCountUnreadService: NotificationsCountUnreadService,
    private readonly notificationsMarkAllAsReadService: NotificationsMarkAllAsReadService,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: listNotificationsResponseSchema })
  listNotifications(@CurrentUser() user: AuthUser) {
    return this.notificationsListService.listNotifications(user.id);
  }

  @Get('unread-count')
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: countUnreadResponseSchema })
  countUnread(@CurrentUser() user: AuthUser) {
    return this.notificationsCountUnreadService.countUnread(user.id);
  }

  @Post('read')
  @HttpCode(HttpStatus.NO_CONTENT)
  async markAllAsRead(@CurrentUser() user: AuthUser) {
    await this.notificationsMarkAllAsReadService.markAllAsRead(user.id);
  }
}
