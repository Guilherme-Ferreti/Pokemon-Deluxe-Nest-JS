import { ConflictException } from '@nestjs/common';

export class BattleAlreadyInProgressException extends ConflictException {
  constructor() {
    super('You are already in a battle.');
  }
}
