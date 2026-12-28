import { ConflictException } from '@nestjs/common';

export class NotEnoughMoneyException extends ConflictException {
  constructor(amount: number) {
    super(`You need ₽ ${amount.toLocaleString('en-US')} to do this.`);
  }
}
