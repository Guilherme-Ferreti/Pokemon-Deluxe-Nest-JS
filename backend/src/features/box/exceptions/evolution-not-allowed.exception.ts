import { ConflictException } from '@nestjs/common';

export class EvolutionNotAllowedException extends ConflictException {
  constructor(unmetRequirement: string) {
    super(`This Pokémon can't evolve yet. ${unmetRequirement}.`);
  }
}
