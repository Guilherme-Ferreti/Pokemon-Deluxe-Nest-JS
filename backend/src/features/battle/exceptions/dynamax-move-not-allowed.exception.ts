import { ConflictException } from '@nestjs/common';

export class DynamaxMoveNotAllowedException extends ConflictException {
  constructor(moveName: string) {
    super(`Only G-Max Pokémon can use ${moveName}.`);
  }
}
