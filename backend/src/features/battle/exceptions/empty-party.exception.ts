import { ConflictException } from '@nestjs/common';

export class EmptyPartyException extends ConflictException {
  constructor() {
    super('Your party has no Pokémon to battle with.');
  }
}
