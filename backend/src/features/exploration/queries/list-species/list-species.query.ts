import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { Area } from '../../../../common/types/area.enum.js';
import type { areaSpeciesSchema } from '../../schemas/responses/area-species.schema.js';

export class ListSpeciesQuery extends Query<
  z.input<typeof areaSpeciesSchema>[]
> {
  constructor(public readonly area: Area) {
    super();
  }
}
