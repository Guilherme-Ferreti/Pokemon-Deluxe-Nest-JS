import { ConflictException } from '@nestjs/common';

export class NoEncounterException extends ConflictException {
  constructor() {
    super('There is no wild Pokémon to battle. Explore an area first.');
  }
}
