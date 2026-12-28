import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import { todayInUtc } from '../../../common/utils/day.js';
import gameConfig from '../../../config/game.config.js';
import { moves } from '../../../database/schemas/moves.schema.js';
import { tmRotations } from '../../../database/schemas/tm-rotations.schema.js';
import type { Database } from '../../../database/types.js';

@Injectable()
export class TmRotationService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  /** Every player gets the same TMs until midnight UTC. */
  async listTodaysTms() {
    const today = todayInUtc();

    const moveIds =
      (await this.findMoveIds(today)) ?? (await this.createRotation(today));

    return this.db
      .select({
        id: moves.id,
        slug: moves.slug,
        name: moves.name,
        type: moves.type,
        power: moves.power,
        tmCode: moves.tmCode,
      })
      .from(moves)
      .where(inArray(moves.id, moveIds))
      .orderBy(asc(moves.tmCode));
  }

  private async findMoveIds(date: string) {
    const [rotation] = await this.db
      .select({ moveIds: tmRotations.moveIds })
      .from(tmRotations)
      .where(eq(tmRotations.date, date));

    return rotation?.moveIds;
  }

  private async createRotation(date: string) {
    const moveIds = await this.pickRandomMoveIds();

    const [created] = await this.db
      .insert(tmRotations)
      .values({ date, moveIds })
      .onConflictDoNothing()
      .returning({ moveIds: tmRotations.moveIds });

    if (created) return created.moveIds;

    const createdMeanwhile = await this.findMoveIds(date);

    return createdMeanwhile!;
  }

  private async pickRandomMoveIds() {
    const picked = await this.db
      .select({ id: moves.id })
      .from(moves)
      .where(and(eq(moves.isZMove, false), eq(moves.isDynamaxMove, false)))
      .orderBy(sql`random()`)
      .limit(this.game.shop.dailyTmCount);

    if (picked.length === 0) {
      throw new Error('No move can be sold as a TM: seed the database.');
    }

    return picked.map(({ id }) => id);
  }
}
