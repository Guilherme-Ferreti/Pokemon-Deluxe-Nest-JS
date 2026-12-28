import { ConflictException } from '@nestjs/common';

export class PokemonInBattleException extends ConflictException {
  constructor(pokemonName: string) {
    super(
      `${pokemonName} is taking part in a battle. Finish the battle first.`,
    );
  }
}
