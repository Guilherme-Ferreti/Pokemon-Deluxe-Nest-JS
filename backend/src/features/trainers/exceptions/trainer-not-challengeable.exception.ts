import { ConflictException } from '@nestjs/common';

export class TrainerNotChallengeableException extends ConflictException {
  constructor() {
    super(
      'Gym leaders, the Elite Four and Champions are challenged from the Gyms page.',
    );
  }
}
