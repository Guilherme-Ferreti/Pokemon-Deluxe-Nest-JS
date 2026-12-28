import { ConflictException } from '@nestjs/common';

export class MoveAlreadyKnownException extends ConflictException {
  constructor(pokemonName: string, moveName: string) {
    super(`${pokemonName} already knows ${moveName}.`);
  }
}
