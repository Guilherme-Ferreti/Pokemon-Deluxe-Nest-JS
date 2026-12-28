import { ConflictException } from '@nestjs/common';

export class RerollAlreadyUsedException extends ConflictException {
  constructor() {
    super("You've already used today's reroll. You get a new one tomorrow.");
  }
}
