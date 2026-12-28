import { ConflictException } from '@nestjs/common';

export class TowerRunAlreadyActiveException extends ConflictException {
  constructor() {
    super(
      "You're already climbing the Battle Tower. Finish or quit that run first.",
    );
  }
}
