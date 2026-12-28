import { ConflictException } from '@nestjs/common';

export class MissionNotRerollableException extends ConflictException {
  constructor() {
    super("Only today's unfinished daily missions can be rerolled.");
  }
}
