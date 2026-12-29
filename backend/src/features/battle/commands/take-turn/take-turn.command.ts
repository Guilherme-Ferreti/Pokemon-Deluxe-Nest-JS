import { Command } from '@nestjs/cqrs';

export class TakeTurnCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly moveSlot: number,
  ) {
    super();
  }
}
