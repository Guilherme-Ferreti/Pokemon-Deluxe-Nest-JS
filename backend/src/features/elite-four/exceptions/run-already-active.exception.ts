import { ConflictException } from '@nestjs/common';
import type { Region } from '../../../common/types/region.enum.js';
import { regionName } from '../../../common/utils/region.js';

export class RunAlreadyActiveException extends ConflictException {
  constructor(region: Region) {
    super(
      `You're already in the middle of the ${regionName(region)} Elite Four. Finish or quit that run first.`,
    );
  }
}
