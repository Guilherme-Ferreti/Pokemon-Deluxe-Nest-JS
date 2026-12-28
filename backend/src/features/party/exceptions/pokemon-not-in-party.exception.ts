import { ConflictException } from '@nestjs/common';

export class PokemonNotInPartyException extends ConflictException {
  constructor(pokemonName: string) {
    super(`${pokemonName} is not in your party.`);
  }
}
