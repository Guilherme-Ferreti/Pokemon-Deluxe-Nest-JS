import { Command } from '@nestjs/cqrs';
import type z from 'zod';
import type { ClaimMissionInput } from '../../schemas/inputs/claim-mission-input.schema.js';
import type { claimMissionResponseSchema } from '../../schemas/responses/claim-mission-response.schema.js';

export class ClaimMissionCommand extends Command<
  z.input<typeof claimMissionResponseSchema>
> {
  constructor(
    public readonly userId: string,
    public readonly missionId: string,
    public readonly input: ClaimMissionInput,
  ) {
    super();
  }
}
