import { ConflictException } from '@nestjs/common';

export class PartyFullException extends ConflictException {
  constructor() {
    super('Your party is full. Send a Pokémon to the Box first.');
  }
}
