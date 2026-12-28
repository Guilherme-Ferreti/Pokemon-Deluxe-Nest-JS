import { ConflictException } from '@nestjs/common';

export class IncubatorNotIdleException extends ConflictException {
  constructor(incubatorIndex: number) {
    super(`Incubator #${incubatorIndex} can't take an egg right now.`);
  }
}
