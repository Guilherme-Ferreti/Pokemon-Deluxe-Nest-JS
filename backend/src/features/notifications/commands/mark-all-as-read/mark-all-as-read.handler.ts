import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, isNull } from 'drizzle-orm';
import { notifications } from '../../../../database/schemas/notifications.schema.js';
import type { Database } from '../../../../database/types.js';
import { MarkAllAsReadCommand } from './mark-all-as-read.command.js';

@CommandHandler(MarkAllAsReadCommand)
export class MarkAllAsReadHandler implements ICommandHandler<MarkAllAsReadCommand> {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async execute({ userId }: MarkAllAsReadCommand) {
    await this.db
      .update(notifications)
      .set({ readAt: new Date() })
      .where(
        and(eq(notifications.userId, userId), isNull(notifications.readAt)),
      );
  }
}
