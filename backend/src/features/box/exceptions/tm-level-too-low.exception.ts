import { ConflictException } from '@nestjs/common';

export class TmLevelTooLowException extends ConflictException {
  constructor(tmName: string, requiredLevel: number) {
    super(`Only level ${requiredLevel} Pokémon can learn ${tmName}.`);
  }
}
