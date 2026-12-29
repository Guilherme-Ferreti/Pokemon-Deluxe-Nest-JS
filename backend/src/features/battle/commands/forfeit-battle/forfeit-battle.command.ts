import { Command } from '@nestjs/cqrs';

export class ForfeitBattleCommand extends Command<void> {
  constructor(public readonly userId: string) {
    super();
  }
}
