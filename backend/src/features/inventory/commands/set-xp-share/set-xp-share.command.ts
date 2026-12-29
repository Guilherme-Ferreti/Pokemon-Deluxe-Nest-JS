import { Command } from '@nestjs/cqrs';

export class SetXpShareCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly isEnabled: boolean,
  ) {
    super();
  }
}
