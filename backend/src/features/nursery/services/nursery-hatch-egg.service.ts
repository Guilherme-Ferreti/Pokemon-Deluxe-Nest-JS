import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, isNull, lte } from 'drizzle-orm';
import { incubations } from '../../../database/schemas/incubations.schema.js';
import { species } from '../../../database/schemas/species.schema.js';
import type { Database } from '../../../database/types.js';
import { displayName } from '../../pokemon/mechanics/appearance.js';
import { EggNotReadyToHatchException } from '../exceptions/egg-not-ready-to-hatch.exception.js';

@Injectable()
export class NurseryHatchEggService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async hatchEgg(userId: string, incubatorIndex: number) {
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
      .returning({ isShiny: incubations.isShiny, speciesName: species.name });

    if (!hatched) throw new EggNotReadyToHatchException(incubatorIndex);

    return { name: displayName(hatched.speciesName, hatched.isShiny) };
  }
}
