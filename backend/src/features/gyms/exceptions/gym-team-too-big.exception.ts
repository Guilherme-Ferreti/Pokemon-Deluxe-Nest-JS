import { ConflictException } from '@nestjs/common';

export class GymTeamTooBigException extends ConflictException {
  constructor(leaderTeamSize: number) {
    super(`Choose 1 to ${leaderTeamSize} Pokémon for this gym.`);
  }
}
