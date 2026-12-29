import { Command } from '@nestjs/cqrs';
import type z from 'zod';
import type { catchPokemonResponseSchema } from '../../schemas/responses/catch-pokemon-response.schema.js';

export class CatchPokemonCommand extends Command<
  z.input<typeof catchPokemonResponseSchema>
> {
  constructor(
    public readonly userId: string,
    public readonly incubatorIndex: number,
    public readonly pokeballId: string,
  ) {
    super();
  }
}
