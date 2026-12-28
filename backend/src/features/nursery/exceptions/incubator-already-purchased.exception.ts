import { ConflictException } from '@nestjs/common';

export class IncubatorAlreadyPurchasedException extends ConflictException {
  constructor(incubatorIndex: number) {
    super(`Incubator #${incubatorIndex} has already been purchased.`);
  }
}
