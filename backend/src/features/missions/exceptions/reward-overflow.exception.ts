import { ConflictException } from '@nestjs/common';

export class RewardOverflowException extends ConflictException {
  constructor(overflowingItems: string[]) {
    super(
      `Your inventory is too full to hold ${overflowingItems.join(' and ')}.`,
    );
  }
}
