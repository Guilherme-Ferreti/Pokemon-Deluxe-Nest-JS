import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { getWaitingResponseSchema } from '../../schemas/responses/get-waiting-response.schema.js';

export class GetWaitingQuery extends Query<
  z.input<typeof getWaitingResponseSchema>
> {
  constructor(public readonly userId: string) {
    super();
  }
}
