import { ConflictException } from '@nestjs/common';

export class EggNotReadyToHatchException extends ConflictException {
  constructor(incubatorIndex: number) {
    super(
      `Incubator #${incubatorIndex} doesn't have an egg that is ready to hatch.`,
    );
  }
}
