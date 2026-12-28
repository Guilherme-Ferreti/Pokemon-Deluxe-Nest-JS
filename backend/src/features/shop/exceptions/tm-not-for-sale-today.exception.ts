import { ConflictException } from '@nestjs/common';

export class TmNotForSaleTodayException extends ConflictException {
  constructor() {
    super("This TM isn't for sale today.");
  }
}
