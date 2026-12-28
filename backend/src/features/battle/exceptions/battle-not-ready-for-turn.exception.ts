import { ConflictException } from '@nestjs/common';

export class BattleNotReadyForTurnException extends ConflictException {
  constructor() {
    super("You can't take a turn in this battle right now.");
  }
}
