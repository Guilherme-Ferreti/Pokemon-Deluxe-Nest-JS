import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { getPartyResponseSchema } from '../../schemas/responses/get-party-response.schema.js';

export class GetPartyQuery extends Query<
  z.input<typeof getPartyResponseSchema>
> {
  constructor(public readonly userId: string) {
    super();
  }
}
