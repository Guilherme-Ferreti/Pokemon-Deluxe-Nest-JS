import { ConflictException } from '@nestjs/common';

export class NotAGymLeaderException extends ConflictException {
  constructor() {
    super('Only gym leaders can be challenged to a gym battle.');
  }
}
