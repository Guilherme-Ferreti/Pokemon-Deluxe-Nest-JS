import { Command } from '@nestjs/cqrs';
import type { AuthUser } from '../../../auth/session/session-auth.provider.js';

export class PlaceEggCommand extends Command<void> {
  constructor(
    public readonly user: AuthUser,
    public readonly incubatorIndex: number,
  ) {
    super();
  }
}
