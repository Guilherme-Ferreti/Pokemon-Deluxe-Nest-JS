import { ConflictException } from '@nestjs/common';

export class EvolutionNotOfSpeciesException extends ConflictException {
  constructor(pokemonName: string, evolutionName: string) {
    super(`${pokemonName} can't evolve into ${evolutionName}.`);
  }
}
