import { Command } from '@nestjs/cqrs';

export class ChallengeGymCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly leaderId: string,
    public readonly pokemonIds: string[],
  ) {
    super();
  }
}
