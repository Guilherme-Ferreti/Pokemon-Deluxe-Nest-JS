import { ConflictException } from '@nestjs/common';

export class PartyOrderMismatchException extends ConflictException {
  constructor() {
    super(
      'Your party has changed since this page loaded. Here is its current order.',
    );
  }
}
