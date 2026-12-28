import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import { hours } from '@nestjs/throttler';
import { eq, sql } from 'drizzle-orm';
import gameConfig from '../../../config/game.config.js';
import { incubations } from '../../../database/schemas/incubations.schema.js';
import { species } from '../../../database/schemas/species.schema.js';
import type { Database } from '../../../database/types.js';
import type { AuthUser } from '../../auth/session-auth.provider.js';
import { rollGender } from '../../pokemon/mechanics/gender.js';
import { IncubatorNotIdleException } from '../exceptions/incubator-not-idle.exception.js';

@Injectable()
export class NurseryPlaceEggService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  async placeEgg(user: AuthUser, incubatorIndex: number) {
    if (!user.purchasedIncubatorIndexes.includes(incubatorIndex)) {
      throw new IncubatorNotIdleException(incubatorIndex);
    }

    const { id, genderRate } = await this.pickRandomEggSpecies();

    const placed = await this.db
      .insert(incubations)
      .values({
        userId: user.id,
        incubatorIndex,
        speciesId: id,
        gender: rollGender(genderRate),
        isShiny: this.rollIsShiny(),
        readyToHatchAt: this.hatchTime(),
      })
      .onConflictDoNothing()
      .returning({ id: incubations.id });

    if (placed.length === 0)
      throw new IncubatorNotIdleException(incubatorIndex);
  }

  private async pickRandomEggSpecies() {
    const [picked] = await this.db
      .select({ id: species.id, genderRate: species.genderRate })
      .from(species)
      .where(eq(species.eggObtainable, true))
      .orderBy(sql`random()`)
      .limit(1);

    if (!picked) {
      throw new Error('No species comes from eggs: seed the database.');
    }

    return picked;
  }

  private rollIsShiny() {
    return Math.random() * 100 < this.game.pokemon.shinyChance;
  }

  private hatchTime() {
    return new Date(Date.now() + hours(this.game.incubation.hatchTimeInHours));
  }
}
