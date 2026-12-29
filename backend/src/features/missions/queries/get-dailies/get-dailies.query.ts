import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { AuthUser } from '../../../auth/session/session-auth.provider.js';
import type { getDailiesResponseSchema } from '../../schemas/responses/get-dailies-response.schema.js';

export class GetDailiesQuery extends Query<
  z.input<typeof getDailiesResponseSchema>
> {
  constructor(public readonly user: AuthUser) {
    super();
  }
}
