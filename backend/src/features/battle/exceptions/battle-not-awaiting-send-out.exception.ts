import { ConflictException } from '@nestjs/common';

export class BattleNotAwaitingSendOutException extends ConflictException {
  constructor() {
    super("There's no Pokémon to send out right now.");
  }
}
