import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { AuthUser } from '../../../auth/session/session-auth.provider.js';
import type { getNurseryResponseSchema } from '../../schemas/responses/get-nursery-response.schema.js';

export class GetNurseryQuery extends Query<
  z.input<typeof getNurseryResponseSchema>
> {
  constructor(public readonly user: AuthUser) {
    super();
  }
}
