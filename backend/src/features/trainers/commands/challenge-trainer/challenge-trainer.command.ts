import { Command } from '@nestjs/cqrs';

export class ChallengeTrainerCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly trainerId: string,
  ) {
    super();
  }
}
