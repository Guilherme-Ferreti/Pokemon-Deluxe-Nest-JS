import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import { Cron, CronExpression } from '@nestjs/schedule';
import { days } from '@nestjs/throttler';
import { and, lte, ne } from 'drizzle-orm';
import { BattleStatus } from '../../../common/types/battle-status.enum.js';
import gameConfig from '../../../config/game.config.js';
import { battles } from '../../../database/schemas/battles.schema.js';
import type { Database } from '../../../database/types.js';

@Injectable()
export class DeleteEndedBattlesService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT, { waitForCompletion: true })
  async deleteEndedBattles() {
    const keptSince = new Date(
      Date.now() - days(this.game.battle.keepEndedDays),
    );

    await this.db
      .delete(battles)
      .where(
        and(
          ne(battles.status, BattleStatus.Ongoing),
          lte(battles.updatedAt, keptSince),
        ),
      );
  }
}
