import { ConflictException } from '@nestjs/common';

export class XpShareNotOwnedException extends ConflictException {
  constructor() {
    super("You don't have the XP Share.");
  }
}
