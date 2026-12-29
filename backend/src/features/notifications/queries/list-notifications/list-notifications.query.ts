import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { listNotificationsResponseSchema } from '../../schemas/responses/list-notifications-response.schema.js';

export class ListNotificationsQuery extends Query<
  z.input<typeof listNotificationsResponseSchema>
> {
  constructor(public readonly userId: string) {
    super();
  }
}
