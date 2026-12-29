import { Command } from '@nestjs/cqrs';

export class SetActiveMoveCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly pokemonId: string,
    public readonly slot: number,
    public readonly moveId: string,
  ) {
    super();
  }
}
