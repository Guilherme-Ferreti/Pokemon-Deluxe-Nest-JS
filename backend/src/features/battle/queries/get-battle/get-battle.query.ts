import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { getBattleResponseSchema } from '../../schemas/responses/get-battle-response.schema.js';

export class GetBattleQuery extends Query<
  z.input<typeof getBattleResponseSchema>
> {
  constructor(public readonly userId: string) {
    super();
  }
}
