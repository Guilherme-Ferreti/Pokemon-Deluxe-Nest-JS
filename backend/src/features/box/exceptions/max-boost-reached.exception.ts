import { ConflictException } from '@nestjs/common';

export class MaxBoostReachedException extends ConflictException {
  constructor(pokemonName: string, maxBoost: number) {
    super(`${pokemonName} is already at +${maxBoost}.`);
  }
}
