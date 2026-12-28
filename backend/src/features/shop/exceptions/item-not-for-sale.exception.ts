import { ConflictException } from '@nestjs/common';

export class ItemNotForSaleException extends ConflictException {
  constructor() {
    super("This item isn't sold in the Shop.");
  }
}
