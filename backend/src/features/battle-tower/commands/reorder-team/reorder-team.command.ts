import { Command } from '@nestjs/cqrs';

export class ReorderTeamCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly pokemonIds: string[],
  ) {
    super();
  }
}
