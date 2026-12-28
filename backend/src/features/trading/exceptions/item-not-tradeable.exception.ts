import { ConflictException } from '@nestjs/common';

export class ItemNotTradeableException extends ConflictException {
  constructor() {
    super("Key items can't be traded.");
  }
}
