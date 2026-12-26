import { ConflictException } from '@nestjs/common';

export class BoxFullException extends ConflictException {
  constructor() {
    super('Your box is full.');
  }
}
