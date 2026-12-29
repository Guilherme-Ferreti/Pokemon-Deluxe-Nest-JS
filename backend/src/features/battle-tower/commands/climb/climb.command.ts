import { Command } from '@nestjs/cqrs';

export class ClimbCommand extends Command<void> {
  constructor(public readonly userId: string) {
    super();
  }
}
