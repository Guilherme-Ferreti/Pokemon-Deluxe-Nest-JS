import { Command } from '@nestjs/cqrs';
import type { Area } from '../../../../common/types/area.enum.js';

export class ExploreAreaCommand extends Command<void> {
  constructor(
    public readonly userId: string,
    public readonly area: Area,
  ) {
    super();
  }
}
