import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, isNotNull } from 'drizzle-orm';
import { haveSameIds } from '../../../../common/utils/have-same-ids.js';
import { pokemonMoves } from '../../../../database/schemas/pokemon-moves.schema.js';
import type { Database, Transaction } from '../../../../database/types.js';
import { PokemonService } from '../../../pokemon/services/pokemon.service.js';
import { ActiveMovesMismatchException } from '../../exceptions/active-moves-mismatch.exception.js';
import { ReorderActiveMovesCommand } from './reorder-active-moves.command.js';

@CommandHandler(ReorderActiveMovesCommand)
export class ReorderActiveMovesHandler implements ICommandHandler<ReorderActiveMovesCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly pokemonService: PokemonService,
  ) {}

  async execute({ userId, pokemonId, moveIds }: ReorderActiveMovesCommand) {
    await this.db.transaction(async (tx) => {
      await this.pokemonService.lockPokemonNotOnTradeHold(
        tx,
        userId,
        pokemonId,
      );

      const activeMoveIds = await this.emptySlots(tx, pokemonId);

      if (!haveSameIds(moveIds, activeMoveIds)) {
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
}
