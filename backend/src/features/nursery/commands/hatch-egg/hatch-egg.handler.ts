import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, isNull, lte } from 'drizzle-orm';
import { incubations } from '../../../../database/schemas/incubations.schema.js';
import { species } from '../../../../database/schemas/species.schema.js';
import type { Database } from '../../../../database/types.js';
import { EggNotReadyToHatchException } from '../../exceptions/egg-not-ready-to-hatch.exception.js';
import { HatchEggCommand } from './hatch-egg.command.js';

@CommandHandler(HatchEggCommand)
export class HatchEggHandler implements ICommandHandler<HatchEggCommand> {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async execute({ userId, incubatorIndex }: HatchEggCommand) {
    const now = new Date();

    const [hatched] = await this.db
      .update(incubations)
      .set({ hatchedAt: now })
      .from(species)
      .where(
        and(
          eq(species.id, incubations.speciesId),
          eq(incubations.userId, userId),
          eq(incubations.incubatorIndex, incubatorIndex),
          lte(incubations.readyToHatchAt, now),
          isNull(incubations.hatchedAt),
          isNull(incubations.caughtAt),
        ),
      )
      .returning({
        isShiny: incubations.isShiny,
        species: { name: species.name },
      });

    if (!hatched) throw new EggNotReadyToHatchException(incubatorIndex);

    return hatched;
  }
}
