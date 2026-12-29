import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, isNotNull, isNull } from 'drizzle-orm';
import { InventoryItemType } from '../../../../common/types/inventory-item-type.enum.js';
import { incubations } from '../../../../database/schemas/incubations.schema.js';
import { species } from '../../../../database/schemas/species.schema.js';
import type { Database, Transaction } from '../../../../database/types.js';
import { EventsService } from '../../../../events/events.service.js';
import { InventoryService } from '../../../inventory/services/inventory.service.js';
import { isLegendaryOrMythical } from '../../../pokemon/mechanics/legendary.js';
import { PokemonService } from '../../../pokemon/services/pokemon.service.js';
import { EggHatchedEvent } from '../../events/egg-hatched.event.js';
import { EggNotReadyToCatchException } from '../../exceptions/egg-not-ready-to-catch.exception.js';
import { CatchPokemonCommand } from './catch-pokemon.command.js';

const HATCHED_LEVEL = 1;

@CommandHandler(CatchPokemonCommand)
export class CatchPokemonHandler implements ICommandHandler<CatchPokemonCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly inventoryService: InventoryService,
    private readonly pokemonService: PokemonService,
    private readonly eventsService: EventsService,
  ) {}

  async execute({ userId, incubatorIndex, pokeballId }: CatchPokemonCommand) {
    const caught = await this.db.transaction(async (tx) => {
      const hatched = await this.completeIncubation(tx, userId, incubatorIndex);

      await this.inventoryService.removeItem(tx, {
        userId,
        itemType: InventoryItemType.Pokeball,
        itemId: pokeballId,
        quantity: 1,
      });

      await this.pokemonService.create(tx, {
        ownerId: userId,
        species: hatched.species,
        pokeballId,
        level: HATCHED_LEVEL,
        gender: hatched.gender,
        isShiny: hatched.isShiny,
      });

      return hatched;
    });

    await this.eventsService.emit(
      new EggHatchedEvent(userId, {
        speciesId: caught.species.id,
        level: HATCHED_LEVEL,
        isShiny: caught.isShiny,
        isLegendary: isLegendaryOrMythical(caught.species),
      }),
    );

    return caught;
  }

  private async completeIncubation(
    tx: Transaction,
    userId: string,
    incubatorIndex: number,
  ) {
    const [completed] = await tx
      .update(incubations)
      .set({ caughtAt: new Date() })
      .from(species)
      .where(
        and(
          eq(species.id, incubations.speciesId),
          eq(incubations.userId, userId),
          eq(incubations.incubatorIndex, incubatorIndex),
          isNotNull(incubations.hatchedAt),
          isNull(incubations.caughtAt),
        ),
      )
      .returning({
        gender: incubations.gender,
        isShiny: incubations.isShiny,
        species: {
          id: species.id,
          name: species.name,
          genderRate: species.genderRate,
          traits: species.traits,
        },
      });

    if (!completed) throw new EggNotReadyToCatchException(incubatorIndex);

    return completed;
  }
}
