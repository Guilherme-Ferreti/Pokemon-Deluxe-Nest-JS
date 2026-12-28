import { ConflictException } from '@nestjs/common';

export class InsufficientInventoryException extends ConflictException {
  constructor() {
    super("You don't have enough of this item.");
  }
}
