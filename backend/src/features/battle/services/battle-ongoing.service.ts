import { Injectable } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { BattleStatus } from '../../../common/types/battle-status.enum.js';
import { battles } from '../../../database/schemas/battles.schema.js';
import type { Transaction } from '../../../database/types.js';
import { BattleAlreadyInProgressException } from '../exceptions/battle-already-in-progress.exception.js';

@Injectable()
export class BattleOngoingService {
  async ensureNoBattleIsOngoing(tx: Transaction, userId: string) {
    if (await this.findOngoing(tx, userId)) {
      throw new BattleAlreadyInProgressException();
    }
  }

  async listPokemonIdsInBattle(tx: Transaction, userId: string) {
    const ongoing = await this.findOngoing(tx, userId);
    const combatants = ongoing?.state.playerSide.combatants ?? [];

    return combatants.map(({ pokemonId }) => pokemonId);
  }

  private async findOngoing(tx: Transaction, userId: string) {
    const [ongoing] = await tx
      .select({ state: battles.state })
      .from(battles)
      .where(
        and(
          eq(battles.userId, userId),
          eq(battles.status, BattleStatus.Ongoing),
        ),
      );

    return ongoing;
  }
}
