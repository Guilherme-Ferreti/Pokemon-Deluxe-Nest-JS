import { Command } from '@nestjs/cqrs';

export class BattleEncounterCommand extends Command<void> {
  constructor(public readonly userId: string) {
    super();
  }
}
