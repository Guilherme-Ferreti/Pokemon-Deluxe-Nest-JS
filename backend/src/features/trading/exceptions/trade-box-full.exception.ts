import { ConflictException } from '@nestjs/common';

export class TradeBoxFullException extends ConflictException {
  constructor(boxOwner: string) {
    super(`${boxOwner} Box is full, so this trade can't happen.`);
  }
}
