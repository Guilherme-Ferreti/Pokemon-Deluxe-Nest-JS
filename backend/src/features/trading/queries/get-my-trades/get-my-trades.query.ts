import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { getMyTradesResponseSchema } from '../../schemas/responses/get-my-trades-response.schema.js';

export class GetMyTradesQuery extends Query<
  z.input<typeof getMyTradesResponseSchema>
> {
  constructor(public readonly userId: string) {
    super();
  }
}
