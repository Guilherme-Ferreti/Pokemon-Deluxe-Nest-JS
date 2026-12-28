import { ConflictException } from '@nestjs/common';

export class PartyCannotBeEmptyException extends ConflictException {
  constructor() {
    super('Your party needs at least one Pokémon.');
  }
}
