import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { sql } from 'drizzle-orm';
import { BattleLogKind } from '../../../common/types/battle-log-kind.enum.js';
import { BattleStatus } from '../../../common/types/battle-status.enum.js';
import gameConfig from '../../../config/game.config.js';
import { trainerVictories } from '../../../database/schemas/trainer-victories.schema.js';
import type { Transaction } from '../../../database/types.js';
import { MoneyService } from '../../economy/services/money.service.js';
import type { Turn } from '../engine/turn.js';
import { battlePayout } from '../mechanics/trainer-payout.js';

@Injectable()
export class BattlePayoutService {
  constructor(
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly moneyService: MoneyService,
  ) {}

  async payOut(
    tx: Transaction,
    userId: string,
    turn: Turn,
    status: BattleStatus,
  ) {
    const { state } = turn;
    const { type } = turn.battle;
    const payout = battlePayout({ type, status, state }, this.game.trainers);

    if (payout && payout.amount > 0) {
      await this.moneyService.add(tx, userId, payout.amount);

      turn.log(
        BattleLogKind.Result,
        `You got ₽ ${payout.amount.toLocaleString('en-US')} for winning!`,
      );
    }

    if (status === BattleStatus.Won && state.trainer?.id) {
      await this.recordVictory(tx, userId, state.trainer.id);
    }
  }

  private async recordVictory(
    tx: Transaction,
    userId: string,
    trainerId: string,
  ) {
    await tx
      .insert(trainerVictories)
      .values({ userId, trainerId, wins: 1, firstWonAt: new Date() })
      .onConflictDoUpdate({
        target: [trainerVictories.userId, trainerVictories.trainerId],
        set: { wins: sql`${trainerVictories.wins} + 1` },
      });
  }
}
