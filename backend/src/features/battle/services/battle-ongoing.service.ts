import { Injectable } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { BattleStatus } from '../../../common/types/battle-status.enum.js';
import { battles } from '../../../database/schemas/battles.schema.js';
import type { Database, Transaction } from '../../../database/types.js';
import { BattleAlreadyInProgressException } from '../exceptions/battle-already-in-progress.exception.js';

@Injectable()
export class BattleOngoingService {
  async ensureNoBattleIsOngoing(tx: Transaction, userId: string) {
    if (await this.isBattleOngoing(tx, userId)) {
      throw new BattleAlreadyInProgressException();
    }
  }

  async isBattleOngoing(db: Database | Transaction, userId: string) {
    return (await db.$count(battles, this.isOngoingOf(userId))) > 0;
  }

  async findOngoingBattleId(db: Database | Transaction, userId: string) {
    const [ongoing] = await db
      .select({ id: battles.id })
      .from(battles)
      .where(this.isOngoingOf(userId));

    return ongoing?.id;
  }

  async listPokemonIdsInBattle(db: Database | Transaction, userId: string) {
    const [ongoing] = await db
      .select({ state: battles.state })
      .from(battles)
      .where(this.isOngoingOf(userId));

    const combatants = ongoing?.state.playerSide.combatants ?? [];

    return combatants.map(({ pokemonId }) => pokemonId);
  }

  private isOngoingOf(userId: string) {
    return and(
      eq(battles.userId, userId),
      eq(battles.status, BattleStatus.Ongoing),
    );
  }
}
