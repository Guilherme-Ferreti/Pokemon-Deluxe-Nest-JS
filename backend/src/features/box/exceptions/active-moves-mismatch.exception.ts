import { ConflictException } from '@nestjs/common';

export class ActiveMovesMismatchException extends ConflictException {
  constructor() {
    super(
      'The active moves have changed since this page loaded. Here is their current order.',
    );
  }
}
