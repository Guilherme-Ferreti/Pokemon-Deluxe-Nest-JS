import { Command } from '@nestjs/cqrs';

export class RemovePokemonCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly pokemonId: string,
  ) {
    super();
  }
}
