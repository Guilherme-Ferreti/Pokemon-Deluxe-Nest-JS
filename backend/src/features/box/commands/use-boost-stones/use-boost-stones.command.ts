import { Command } from '@nestjs/cqrs';
import type z from 'zod';
import type { useBoostStonesResponseSchema } from '../../schemas/responses/use-boost-stones-response.schema.js';
import type { UseBoostStonesInput } from '../../schemas/inputs/use-boost-stones-input.schema.js';

export class UseBoostStonesCommand extends Command<
  z.input<typeof useBoostStonesResponseSchema>
> {
  constructor(
    public readonly userId: string,
    public readonly pokemonId: string,
    public readonly input: UseBoostStonesInput,
  ) {
    super();
  }
}
