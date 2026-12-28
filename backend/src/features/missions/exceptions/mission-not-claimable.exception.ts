import { ConflictException } from '@nestjs/common';

export class MissionNotClaimableException extends ConflictException {
  constructor(isClaimed: boolean) {
    super(
      isClaimed
        ? 'This reward was already claimed.'
        : 'Finish this mission before claiming its reward.',
    );
  }
}
