import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { getTowerResponseSchema } from '../../schemas/responses/get-tower-response.schema.js';

export class GetTowerQuery extends Query<
  z.input<typeof getTowerResponseSchema>
> {
  constructor(public readonly userId: string) {
    super();
  }
}
