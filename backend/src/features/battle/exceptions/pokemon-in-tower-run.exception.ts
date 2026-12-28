import { ConflictException } from '@nestjs/common';

export class PokemonInTowerRunException extends ConflictException {
  constructor(pokemonName: string) {
    super(`${pokemonName} is in a Battle Tower run. Quit the run first.`);
  }
}
