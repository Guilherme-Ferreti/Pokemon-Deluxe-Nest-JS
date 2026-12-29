import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { AuthUser } from '../../../auth/session/session-auth.provider.js';
import type { getMissionsResponseSchema } from '../../schemas/responses/get-missions-response.schema.js';

export class GetMissionsQuery extends Query<
  z.input<typeof getMissionsResponseSchema>
> {
  constructor(public readonly user: AuthUser) {
    super();
  }
}
