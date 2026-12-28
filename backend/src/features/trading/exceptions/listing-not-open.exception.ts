import { ConflictException } from '@nestjs/common';

export class ListingNotOpenException extends ConflictException {
  constructor() {
    super('This listing is no longer open.');
  }
}
