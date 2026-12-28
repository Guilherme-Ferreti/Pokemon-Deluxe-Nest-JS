import { ConflictException } from '@nestjs/common';

export class OncePerBattleMoveAlreadyUsedException extends ConflictException {
  constructor(moveName: string) {
    super(`${moveName} can only be used once per battle.`);
  }
}
