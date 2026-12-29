import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { getPlayerResponseSchema } from '../../schemas/responses/get-player-response.schema.js';

export class GetPlayerQuery extends Query<
  z.input<typeof getPlayerResponseSchema>
> {
  constructor(
    public readonly viewerId: string,
    public readonly playerId: string,
  ) {
    super();
  }
}
