import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { listTrainersResponseSchema } from '../../schemas/responses/list-trainers-response.schema.js';

export class ListTrainersQuery extends Query<
  z.input<typeof listTrainersResponseSchema>
> {
  constructor(public readonly userId: string) {
    super();
  }
}
