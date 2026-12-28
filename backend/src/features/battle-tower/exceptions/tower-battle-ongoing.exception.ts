import { ConflictException } from '@nestjs/common';

export class TowerBattleOngoingException extends ConflictException {
  constructor() {
    super('Finish or forfeit your Tower battle first.');
  }
}
