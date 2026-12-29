import { Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, gt } from 'drizzle-orm';
import { InventoryItemType } from '../../../../common/types/inventory-item-type.enum.js';
import gameConfig from '../../../../config/game.config.js';
import { inventoryItems } from '../../../../database/schemas/inventory-items.schema.js';
import { pokemon } from '../../../../database/schemas/pokemon.schema.js';
import { specialItems } from '../../../../database/schemas/special-items.schema.js';
import type { Database, Transaction } from '../../../../database/types.js';
import { EventsService } from '../../../../events/events.service.js';
import { InsufficientInventoryException } from '../../../inventory/exceptions/insufficient-inventory.exception.js';
import { InventoryService } from '../../../inventory/services/inventory.service.js';
import { BOOST_STONE_SLUG } from '../../../inventory/utils/special-item-slugs.js';
import { rollBoostStones } from '../../../pokemon/mechanics/boost-stones.js';
import { PokemonService } from '../../../pokemon/services/pokemon.service.js';
import { PokemonBoostedEvent } from '../../events/pokemon-boosted.event.js';
import { MaxBoostReachedException } from '../../exceptions/max-boost-reached.exception.js';
import { UseBoostStonesCommand } from './use-boost-stones.command.js';

@CommandHandler(UseBoostStonesCommand)
export class UseBoostStonesHandler implements ICommandHandler<UseBoostStonesCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly pokemonService: PokemonService,
    private readonly inventoryService: InventoryService,
    private readonly eventsService: EventsService,
  ) {}

  async execute({
    userId,
    pokemonId,
    input: { maxStones, targetBoost },
  }: UseBoostStonesCommand) {
    const { maxBoost } = this.game.pokemon;

    const result = await this.db.transaction(async (tx) => {
      const { boost, name } =
        await this.pokemonService.lockPokemonNotOnTradeHold(
          tx,
          userId,
          pokemonId,
        );

      if (boost >= maxBoost) throw new MaxBoostReachedException(name, maxBoost);

      const stones = await this.lockOwnedStones(tx, userId);

      const rolled = rollBoostStones(
        { boost, targetBoost, maxStones: Math.min(maxStones, stones.quantity) },
        { maxBoost, ...this.game.boost },
      );

      if (rolled.stonesUsed > 0) {
        await this.inventoryService.removeItem(tx, {
          userId,
          itemType: InventoryItemType.SpecialItem,
          itemId: stones.itemId,
          quantity: rolled.stonesUsed,
        });

        await tx
          .update(pokemon)
          .set({ boost: rolled.boostAfter })
          .where(eq(pokemon.id, pokemonId));
      }

      return rolled;
    });

    await this.eventsService.emit(
      new PokemonBoostedEvent(userId, result.boostAfter),
    );

    return result;
  }

  private async lockOwnedStones(tx: Transaction, userId: string) {
    const [stones] = await tx
      .select({
        itemId: inventoryItems.itemId,
        quantity: inventoryItems.quantity,
      })
      .from(inventoryItems)
      .innerJoin(specialItems, eq(specialItems.id, inventoryItems.itemId))
      .where(
        and(
          eq(inventoryItems.userId, userId),
          eq(inventoryItems.itemType, InventoryItemType.SpecialItem),
          eq(specialItems.slug, BOOST_STONE_SLUG),
          gt(inventoryItems.quantity, 0),
        ),
      )
      .for('update', { of: inventoryItems });

    if (!stones) throw new InsufficientInventoryException();

    return stones;
  }
}
