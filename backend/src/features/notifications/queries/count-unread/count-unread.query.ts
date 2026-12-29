import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { countUnreadResponseSchema } from '../../schemas/responses/count-unread-response.schema.js';

export class CountUnreadQuery extends Query<
  z.input<typeof countUnreadResponseSchema>
> {
  constructor(public readonly userId: string) {
    super();
  }
}
