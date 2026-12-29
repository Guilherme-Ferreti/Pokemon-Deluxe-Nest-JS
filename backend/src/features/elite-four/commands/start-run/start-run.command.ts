import { Command } from '@nestjs/cqrs';
import type { Region } from '../../../../common/types/region.enum.js';

export class StartRunCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly region: Region,
  ) {
    super();
  }
}
