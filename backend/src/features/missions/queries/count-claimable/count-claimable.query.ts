import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { countClaimableResponseSchema } from '../../schemas/responses/count-claimable-response.schema.js';

export class CountClaimableQuery extends Query<
  z.input<typeof countClaimableResponseSchema>
> {
  constructor(public readonly userId: string) {
    super();
  }
}
