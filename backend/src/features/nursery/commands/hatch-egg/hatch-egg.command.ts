import { Command } from '@nestjs/cqrs';
import type z from 'zod';
import type { hatchEggResponseSchema } from '../../schemas/responses/hatch-egg-response.schema.js';

export class HatchEggCommand extends Command<
  z.input<typeof hatchEggResponseSchema>
> {
  constructor(
    public readonly userId: string,
    public readonly incubatorIndex: number,
  ) {
    super();
  }
}
