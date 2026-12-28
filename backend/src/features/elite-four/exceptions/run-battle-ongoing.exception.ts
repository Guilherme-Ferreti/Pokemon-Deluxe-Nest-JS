import { ConflictException } from '@nestjs/common';

export class RunBattleOngoingException extends ConflictException {
  constructor() {
    super(
      "You can't quit in the middle of a battle. Forfeit the battle instead.",
    );
  }
}
