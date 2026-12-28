import { ConflictException } from '@nestjs/common';

export class PokemonLockedException extends ConflictException {
  constructor(pokemonName: string) {
    super(`${pokemonName} is locked. Unlock it first.`);
  }
}
