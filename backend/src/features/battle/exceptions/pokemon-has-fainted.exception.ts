import { ConflictException } from '@nestjs/common';

export class PokemonHasFaintedException extends ConflictException {
  constructor(pokemonName: string) {
    super(`${pokemonName} has fainted and can't battle.`);
  }
}
