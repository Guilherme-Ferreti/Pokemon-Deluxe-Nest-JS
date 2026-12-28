import { ConflictException } from '@nestjs/common';

export class PokemonAlreadyInPartyException extends ConflictException {
  constructor(pokemonName: string) {
    super(`${pokemonName} is already in your party.`);
  }
}
