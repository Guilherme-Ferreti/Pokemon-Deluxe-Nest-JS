import { ConflictException } from '@nestjs/common';

export class NotAWildBattleException extends ConflictException {
  constructor() {
    super('You can only throw a ball at a wild Pokémon.');
  }
}
