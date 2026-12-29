import { Command } from '@nestjs/cqrs';

export class StartRunCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly pokemonIds: string[],
  ) {
    super();
  }
}
