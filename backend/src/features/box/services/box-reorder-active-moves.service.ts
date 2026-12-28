import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, isNotNull } from 'drizzle-orm';
import { pokemonMoves } from '../../../database/schemas/pokemon-moves.schema.js';
import type { Database, Transaction } from '../../../database/types.js';
import { PokemonService } from '../../pokemon/services/pokemon.service.js';
import { ActiveMovesMismatchException } from '../exceptions/active-moves-mismatch.exception.js';

@Injectable()
export class BoxReorderActiveMovesService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly pokemonService: PokemonService,
  ) {}

  async reorderActiveMoves(
    userId: string,
    pokemonId: string,
    moveIds: string[],
  ) {
    await this.db.transaction(async (tx) => {
      await this.pokemonService.lockPokemonNotOnTradeHold(
        tx,
        userId,
        pokemonId,
      );

      const activeMoveIds = await this.emptySlots(tx, pokemonId);

      if (!this.haveSameIds(moveIds, activeMoveIds)) {
        throw new ActiveMovesMismatchException();
      }

      for (const [index, moveId] of moveIds.entries()) {
        await tx
          .update(pokemonMoves)
          .set({ slot: index + 1 })
          .where(
            and(
              eq(pokemonMoves.pokemonId, pokemonId),
              eq(pokemonMoves.moveId, moveId),
            ),
          );
      }
    });
  }

  private async emptySlots(tx: Transaction, pokemonId: string) {
    const emptied = await tx
      .update(pokemonMoves)
      .set({ slot: null })
      .where(
        and(
          eq(pokemonMoves.pokemonId, pokemonId),
          isNotNull(pokemonMoves.slot),
        ),
      )
      .returning({ moveId: pokemonMoves.moveId });

    return emptied.map(({ moveId }) => moveId);
  }

  private haveSameIds(moveIds: string[], activeMoveIds: string[]) {
    return (
      moveIds.length === activeMoveIds.length &&
      activeMoveIds.every((id) => moveIds.includes(id))
    );
  }
}
