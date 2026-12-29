import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq } from 'drizzle-orm';
import { pokemonMoves } from '../../../../database/schemas/pokemon-moves.schema.js';
import type { Database, Transaction } from '../../../../database/types.js';
import { PokemonService } from '../../../pokemon/services/pokemon.service.js';
import { MoveNotKnownException } from '../../exceptions/move-not-known.exception.js';

@Injectable()
export class BoxSetActiveMoveService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly pokemonService: PokemonService,
  ) {}

  async setActiveMove(
    userId: string,
    pokemonId: string,
    slot: number,
    moveId: string,
  ) {
    await this.db.transaction(async (tx) => {
      const owned = await this.pokemonService.lockPokemonNotOnTradeHold(
        tx,
        userId,
        pokemonId,
      );
      const knownMoves = await this.pokemonService.listKnownMoves(
        tx,
        pokemonId,
      );
      const chosen = knownMoves.find((move) => move.moveId === moveId);
      const replaced = knownMoves.find((move) => move.slot === slot);

      if (!chosen) throw new MoveNotKnownException(owned.name);
      if (chosen === replaced) return;

      await this.setSlot(tx, pokemonId, moveId, null);

      if (replaced) {
        await this.setSlot(tx, pokemonId, replaced.moveId, chosen.slot);
      }

      await this.setSlot(tx, pokemonId, moveId, slot);
    });
  }

  private async setSlot(
    tx: Transaction,
    pokemonId: string,
    moveId: string,
    slot: number | null,
  ) {
    await tx
      .update(pokemonMoves)
      .set({ slot })
      .where(
        and(
          eq(pokemonMoves.pokemonId, pokemonId),
          eq(pokemonMoves.moveId, moveId),
        ),
      );
  }
}
