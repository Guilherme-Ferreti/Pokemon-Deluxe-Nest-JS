import { Command } from '@nestjs/cqrs';

export class ReorderActiveMovesCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly pokemonId: string,
    public readonly moveIds: string[],
  ) {
    super();
  }
}
