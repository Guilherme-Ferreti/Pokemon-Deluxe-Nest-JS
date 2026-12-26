import { ConflictException } from '@nestjs/common';

export class InventoryStackFullException extends ConflictException {
  constructor(maxStack: number) {
    super(`You can't hold more than ${maxStack} of this item.`);
  }
}
