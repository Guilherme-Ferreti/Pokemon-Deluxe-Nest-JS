import { Inject, NotFoundException } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { InventoryItemType } from '../../../../common/types/inventory-item-type.enum.js';
import gameConfig from '../../../../config/game.config.js';
import { moves } from '../../../../database/schemas/moves.schema.js';
import { pokemonMoves } from '../../../../database/schemas/pokemon-moves.schema.js';
import type { Database } from '../../../../database/types.js';
import { EventsService } from '../../../../events/events.service.js';
import { tmName } from '../../../inventory/mechanics/tm.js';
import { InventoryService } from '../../../inventory/services/inventory.service.js';
import { PokemonService } from '../../../pokemon/services/pokemon.service.js';
import { TmTaughtEvent } from '../../events/tm-taught.event.js';
import { MoveAlreadyKnownException } from '../../exceptions/move-already-known.exception.js';
import { TmLevelTooLowException } from '../../exceptions/tm-level-too-low.exception.js';
import { isTmLevelTooLow } from '../../mechanics/tm-level.js';
import { TeachTmCommand } from './teach-tm.command.js';

@CommandHandler(TeachTmCommand)
export class TeachTmHandler implements ICommandHandler<TeachTmCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly pokemonService: PokemonService,
    private readonly inventoryService: InventoryService,
    private readonly eventsService: EventsService,
  ) {}

  async execute({ userId, pokemonId, moveId }: TeachTmCommand) {
    const move = await this.getMove(moveId);
    const { maxLevel } = this.game.pokemon;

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

      if (knownMoves.some((known) => known.moveId === moveId)) {
        throw new MoveAlreadyKnownException(owned.name, move.name);
      }

      if (isTmLevelTooLow(move, owned.level, maxLevel)) {
        throw new TmLevelTooLowException(tmName(move), maxLevel);
      }

      await this.inventoryService.removeItem(tx, {
        userId,
        itemType: InventoryItemType.Tm,
        itemId: moveId,
        quantity: 1,
      });

      await tx.insert(pokemonMoves).values({
        pokemonId,
        moveId,
        slot: this.firstEmptySlot(knownMoves.map(({ slot }) => slot)),
      });
    });

    await this.eventsService.emit(new TmTaughtEvent(userId));
  }

  private async getMove(moveId: string) {
    const [move] = await this.db
      .select({
        name: moves.name,
        tmCode: moves.tmCode,
        isZMove: moves.isZMove,
        isDynamaxMove: moves.isDynamaxMove,
      })
      .from(moves)
      .where(eq(moves.id, moveId));

    if (!move) throw new NotFoundException('Move not found.');

    return move;
  }

  private firstEmptySlot(takenSlots: (number | null)[]) {
    for (let slot = 1; slot <= this.game.pokemon.maxActiveMoves; slot++) {
      if (!takenSlots.includes(slot)) return slot;
    }

    return null;
  }
}
