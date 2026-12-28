import { ConflictException } from '@nestjs/common';

export class OwnListingOfferException extends ConflictException {
  constructor() {
    super("You can't make an offer on your own listing.");
  }
}
