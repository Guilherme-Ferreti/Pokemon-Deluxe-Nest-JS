import { ConflictException } from '@nestjs/common';

export class RunNotActiveException extends ConflictException {
  constructor() {
    super('You have no Elite Four run in progress.');
  }
}
