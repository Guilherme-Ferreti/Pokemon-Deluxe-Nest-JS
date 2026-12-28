import { NotFoundException } from '@nestjs/common';

export class PokemonNotInBattleException extends NotFoundException {
  constructor() {
    super("That Pokémon isn't in this battle.");
  }
}
