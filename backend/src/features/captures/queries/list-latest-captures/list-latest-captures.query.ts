import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { latestCaptureSchema } from '../../schemas/responses/latest-capture.schema.js';

export class ListLatestCapturesQuery extends Query<
  z.input<typeof latestCaptureSchema>[]
> {
  constructor(public readonly limit: number) {
    super();
  }
}
