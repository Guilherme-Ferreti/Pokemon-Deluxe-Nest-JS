import { Command } from '@nestjs/cqrs';

export class ReorderPartyCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly pokemonIds: string[],
  ) {
    super();
  }
}
