import { ConflictException } from '@nestjs/common';

export class TowerRunNotActiveException extends ConflictException {
  constructor() {
    super('You have no Battle Tower run in progress.');
  }
}
