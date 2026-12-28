import { ConflictException } from '@nestjs/common';

export class OfferAlreadyMadeException extends ConflictException {
  constructor() {
    super(
      'You already have an offer on this listing. Withdraw it to make a new one.',
    );
  }
}
