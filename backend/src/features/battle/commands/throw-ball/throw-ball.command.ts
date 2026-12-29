import { Command } from '@nestjs/cqrs';

export class ThrowBallCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly pokeballId: string,
  ) {
    super();
  }
}
