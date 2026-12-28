import { ConflictException } from '@nestjs/common';
import type { Region } from '../../../common/types/region.enum.js';
import { regionName } from '../../../common/utils/region.js';

export class BadgesMissingException extends ConflictException {
  constructor(region: Region) {
    super(`Earn all ${regionName(region)} badges to challenge its Elite Four.`);
  }
}
