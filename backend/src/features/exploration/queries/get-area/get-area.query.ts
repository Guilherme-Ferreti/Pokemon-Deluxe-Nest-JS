import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { Area } from '../../../../common/types/area.enum.js';
import type { getAreaResponseSchema } from '../../schemas/responses/get-area-response.schema.js';

export class GetAreaQuery extends Query<z.input<typeof getAreaResponseSchema>> {
  constructor(
    public readonly userId: string,
    public readonly area: Area,
  ) {
    super();
  }
}
