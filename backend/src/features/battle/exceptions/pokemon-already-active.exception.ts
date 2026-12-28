import { ConflictException } from '@nestjs/common';

export class PokemonAlreadyActiveException extends ConflictException {
  constructor(pokemonName: string) {
    super(`${pokemonName} is already in battle.`);
  }
}
