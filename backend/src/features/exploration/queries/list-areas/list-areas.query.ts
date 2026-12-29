import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { listAreasResponseSchema } from '../../schemas/responses/list-areas-response.schema.js';

export class ListAreasQuery extends Query<
  z.input<typeof listAreasResponseSchema>
> {
  constructor(public readonly userId: string) {
    super();
  }
}
