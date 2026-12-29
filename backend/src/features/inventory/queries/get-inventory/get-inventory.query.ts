import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { AuthUser } from '../../../auth/session/session-auth.provider.js';
import type { getInventoryResponseSchema } from '../../schemas/responses/get-inventory-response.schema.js';

export class GetInventoryQuery extends Query<
  z.input<typeof getInventoryResponseSchema>
> {
  constructor(public readonly user: AuthUser) {
    super();
  }
}
