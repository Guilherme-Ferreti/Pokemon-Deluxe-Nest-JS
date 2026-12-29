import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { Region } from '../../../../common/types/region.enum.js';
import type { getRegionResponseSchema } from '../../schemas/responses/get-region-response.schema.js';

export class GetRegionQuery extends Query<
  z.input<typeof getRegionResponseSchema>
> {
  constructor(
    public readonly userId: string,
    public readonly region: Region,
  ) {
    super();
  }
}
