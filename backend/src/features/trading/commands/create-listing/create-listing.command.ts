import { Command } from '@nestjs/cqrs';
import type z from 'zod';
import type { CreateListingInput } from '../../schemas/inputs/create-listing-input.schema.js';
import type { createListingResponseSchema } from '../../schemas/responses/create-listing-response.schema.js';

export class CreateListingCommand extends Command<
  z.input<typeof createListingResponseSchema>
> {
  constructor(
    public readonly userId: string,
    public readonly input: CreateListingInput,
  ) {
    super();
  }
}
