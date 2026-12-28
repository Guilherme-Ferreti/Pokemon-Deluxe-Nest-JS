import { ConflictException } from '@nestjs/common';

export class TowerTeamMismatchException extends ConflictException {
  constructor() {
    super(
      'Your Tower team has changed since this page loaded. Here is its current order.',
    );
  }
}
