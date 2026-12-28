import { ConflictException } from '@nestjs/common';

export class MoveNotKnownException extends ConflictException {
  constructor(pokemonName: string) {
    super(`${pokemonName} doesn't know this move.`);
  }
}
