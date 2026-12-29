import { NotFoundException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, gt } from 'drizzle-orm';
import { InventoryItemType } from '../../../../common/types/inventory-item-type.enum.js';
import { SpeciesTrait } from '../../../../common/types/species-trait.enum.js';
import { inventoryItems } from '../../../../database/schemas/inventory-items.schema.js';
import { pokemonMoves } from '../../../../database/schemas/pokemon-moves.schema.js';
import { pokemon } from '../../../../database/schemas/pokemon.schema.js';
import { speciesBaseMoves } from '../../../../database/schemas/species-base-moves.schema.js';
import type { Database, Transaction } from '../../../../database/types.js';
import { EventsService } from '../../../../events/events.service.js';
import { BattleTowerRunService } from '../../../battle/services/battle-tower-run.service.js';
import { InventoryService } from '../../../inventory/services/inventory.service.js';
import { displayName } from '../../../pokemon/mechanics/appearance.js';
import { unmetEvolutionRequirement } from '../../../pokemon/mechanics/evolution.js';
import { PokemonService } from '../../../pokemon/services/pokemon.service.js';
import { PokemonEvolvedEvent } from '../../events/pokemon-evolved.event.js';
import { EvolutionNotAllowedException } from '../../exceptions/evolution-not-allowed.exception.js';
import { EvolutionNotOfSpeciesException } from '../../exceptions/evolution-not-of-species.exception.js';
import { EvolvePokemonCommand } from './evolve-pokemon.command.js';

@CommandHandler(EvolvePokemonCommand)
export class EvolvePokemonHandler implements ICommandHandler<EvolvePokemonCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly pokemonService: PokemonService,
    private readonly inventoryService: InventoryService,
    private readonly battleTowerRunService: BattleTowerRunService,
    private readonly eventsService: EventsService,
  ) {}

  async execute({
    userId,
    pokemonId,
    speciesEvolutionId,
  }: EvolvePokemonCommand) {
    const evolution = await this.getEvolution(speciesEvolutionId);

    await this.db.transaction(async (tx) => {
      await this.pokemonService.lockOwner(tx, userId);

      const owned = await this.pokemonService.lockPokemonNotOnTradeHold(
        tx,
        userId,
        pokemonId,
      );

      await this.battleTowerRunService.ensurePokemonIsNotInRun(
        tx,
        userId,
        owned,
      );

      if (evolution.fromSpeciesId !== owned.speciesId) {
        throw new EvolutionNotOfSpeciesException(
          owned.name,
          displayName(evolution.into.name, owned.isShiny),
        );
      }

      const unmetRequirement = unmetEvolutionRequirement(
        owned,
        evolution,
        await this.listOwnedEvolutionItemIds(tx, userId),
      );

      if (unmetRequirement) {
        throw new EvolutionNotAllowedException(unmetRequirement);
      }

      if (evolution.evolutionItem) {
        await this.inventoryService.removeItem(tx, {
          userId,
          itemType: InventoryItemType.EvolutionItem,
          itemId: evolution.evolutionItem.id,
          quantity: 1,
        });
      }

      await tx
        .update(pokemon)
        .set({ speciesId: evolution.intoSpeciesId })
        .where(eq(pokemon.id, pokemonId));

      await this.addNewBaseMoves(tx, pokemonId, evolution.intoSpeciesId);
    });

    await this.eventsService.emit(
      new PokemonEvolvedEvent(
        userId,
        evolution.into.traits.includes(SpeciesTrait.Mega),
      ),
    );
  }

  private async getEvolution(id: string) {
    const evolution = await this.db.query.speciesEvolutions.findFirst({
      columns: {
        fromSpeciesId: true,
        intoSpeciesId: true,
        minLevel: true,
        gender: true,
      },
      where: { id },
      with: {
        into: { columns: { name: true, traits: true } },
        evolutionItem: { columns: { id: true, name: true } },
      },
    });

    if (!evolution) throw new NotFoundException('Evolution not found.');

    return evolution;
  }

  private async listOwnedEvolutionItemIds(tx: Transaction, userId: string) {
    const owned = await tx
      .select({ itemId: inventoryItems.itemId })
      .from(inventoryItems)
      .where(
        and(
          eq(inventoryItems.userId, userId),
          eq(inventoryItems.itemType, InventoryItemType.EvolutionItem),
          gt(inventoryItems.quantity, 0),
        ),
      );

    return owned.map(({ itemId }) => itemId);
  }

  private async addNewBaseMoves(
    tx: Transaction,
    pokemonId: string,
    speciesId: string,
  ) {
    const baseMoves = await tx
      .select({ moveId: speciesBaseMoves.moveId })
      .from(speciesBaseMoves)
      .where(eq(speciesBaseMoves.speciesId, speciesId));

    if (baseMoves.length === 0) return;

    await tx
      .insert(pokemonMoves)
      .values(baseMoves.map(({ moveId }) => ({ pokemonId, moveId })))
      .onConflictDoNothing();
  }
}
