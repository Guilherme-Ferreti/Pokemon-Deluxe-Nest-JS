import { ConflictException } from '@nestjs/common';

export class OfferNotPendingException extends ConflictException {
  constructor() {
    super('This offer is no longer pending.');
  }
}
