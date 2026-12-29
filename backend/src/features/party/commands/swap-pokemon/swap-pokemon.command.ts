import { Command } from '@nestjs/cqrs';
import type { SwapPokemonInput } from '../../schemas/inputs/swap-pokemon-input.schema.js';

export class SwapPokemonCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly input: SwapPokemonInput,
  ) {
    super();
  }
}
