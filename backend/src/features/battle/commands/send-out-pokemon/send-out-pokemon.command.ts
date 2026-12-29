import { Command } from '@nestjs/cqrs';

export class SendOutPokemonCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly combatantIndex: number,
  ) {
    super();
  }
}
