import { Command } from '@nestjs/cqrs';

export class TeachTmCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly pokemonId: string,
    public readonly moveId: string,
  ) {
    super();
  }
}
