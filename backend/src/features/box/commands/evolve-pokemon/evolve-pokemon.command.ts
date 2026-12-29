import { Command } from '@nestjs/cqrs';

export class EvolvePokemonCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly pokemonId: string,
    public readonly speciesEvolutionId: string,
  ) {
    super();
  }
}
