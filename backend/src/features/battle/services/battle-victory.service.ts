import { Injectable } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import type { BattleState } from '../../../common/schemas/battle-state.schema.js';
import { BattleStatus } from '../../../common/types/battle-status.enum.js';
import { trainerVictories } from '../../../database/schemas/trainer-victories.schema.js';
import type { Transaction } from '../../../database/types.js';

@Injectable()
export class BattleVictoryService {
  /** Tells whether it's the player's first win against the trainer. */
  async recordVictory(
    tx: Transaction,
    userId: string,
    { trainer }: BattleState,
    status: BattleStatus,
  ) {
    if (status !== BattleStatus.Won || !trainer?.id) return false;

    const [{ wins }] = await tx
      .insert(trainerVictories)
      .values({
        userId,
        trainerId: trainer.id,
        wins: 1,
        firstWonAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [trainerVictories.userId, trainerVictories.trainerId],
        set: { wins: sql`${trainerVictories.wins} + 1` },
      })
      .returning({ wins: trainerVictories.wins });

    return wins === 1;
  }
}
