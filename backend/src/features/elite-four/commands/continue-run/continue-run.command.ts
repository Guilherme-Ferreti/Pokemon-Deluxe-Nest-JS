import { Command } from '@nestjs/cqrs';

export class ContinueRunCommand extends Command<void> {
  constructor(public readonly userId: string) {
    super();
  }
}
