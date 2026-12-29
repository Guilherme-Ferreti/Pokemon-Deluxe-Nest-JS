import { Command } from '@nestjs/cqrs';

export class QuitRunCommand extends Command<void> {
  constructor(public readonly userId: string) {
    super();
  }
}
