import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { getSpeciesResponseSchema } from '../../schemas/responses/get-species-response.schema.js';

export class GetSpeciesQuery extends Query<
  z.input<typeof getSpeciesResponseSchema>
> {
  constructor(
    public readonly userId: string,
    public readonly slug: string,
  ) {
    super();
  }
}
