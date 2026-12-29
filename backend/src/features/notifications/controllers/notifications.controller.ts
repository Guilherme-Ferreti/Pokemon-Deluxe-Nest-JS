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
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../../auth/session/session-auth.provider.js';
import { countUnreadResponseSchema } from '../schemas/responses/count-unread-response.schema.js';
import { listNotificationsResponseSchema } from '../schemas/responses/list-notifications-response.schema.js';
import { CountUnreadQuery } from '../queries/count-unread/count-unread.query.js';
import { ListNotificationsQuery } from '../queries/list-notifications/list-notifications.query.js';
import { MarkAllAsReadCommand } from '../commands/mark-all-as-read/mark-all-as-read.command.js';

@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: listNotificationsResponseSchema })
  listNotifications(@CurrentUser() user: AuthUser) {
    return this.queryBus.execute(new ListNotificationsQuery(user.id));
  }

  @Get('unread-count')
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: countUnreadResponseSchema })
  countUnread(@CurrentUser() user: AuthUser) {
    return this.queryBus.execute(new CountUnreadQuery(user.id));
  }

  @Post('read')
  @HttpCode(HttpStatus.NO_CONTENT)
  async markAllAsRead(@CurrentUser() user: AuthUser) {
    await this.commandBus.execute(new MarkAllAsReadCommand(user.id));
  }
}
