import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { getShopResponseSchema } from '../../schemas/responses/get-shop-response.schema.js';

export class GetShopQuery extends Query<z.input<typeof getShopResponseSchema>> {
  constructor(public readonly userId: string) {
    super();
  }
}
