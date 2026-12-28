import { ConflictException } from '@nestjs/common';

export class BattleAlreadyEndedException extends ConflictException {
  constructor() {
    super('This battle has already ended.');
  }
}
