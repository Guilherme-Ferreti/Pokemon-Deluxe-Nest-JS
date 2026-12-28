import { ConflictException } from '@nestjs/common';

export class ChosenPokemonNotInPartyException extends ConflictException {
  constructor() {
    super('You can only battle with Pokémon from your party.');
  }
}
