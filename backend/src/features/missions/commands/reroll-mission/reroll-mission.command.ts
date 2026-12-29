import { Command } from '@nestjs/cqrs';
import type z from 'zod';
import type { rerollMissionResponseSchema } from '../../schemas/responses/reroll-mission-response.schema.js';

export class RerollMissionCommand extends Command<
  z.input<typeof rerollMissionResponseSchema>
> {
  constructor(
    public readonly userId: string,
    public readonly missionId: string,
  ) {
    super();
  }
}
