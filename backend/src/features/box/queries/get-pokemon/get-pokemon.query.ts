import { Query } from '@nestjs/cqrs';
import type z from 'zod';
import type { getPokemonResponseSchema } from '../../schemas/responses/get-pokemon-response.schema.js';

export class GetPokemonQuery extends Query<
  z.input<typeof getPokemonResponseSchema>
> {
  constructor(
    public readonly userId: string,
    public readonly pokemonId: string,
  ) {
    super();
  }
}
