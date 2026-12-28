import { ConflictException } from '@nestjs/common';

export class EggNotReadyToCatchException extends ConflictException {
  constructor(incubatorIndex: number) {
    super(
      `Incubator #${incubatorIndex} doesn't have a Pokémon that is ready to catch.`,
    );
  }
}
