import { NotFoundException } from '@nestjs/common';

export class EmptyMoveSlotException extends NotFoundException {
  constructor() {
    super('Your Pokémon has no move in this slot.');
  }
}
