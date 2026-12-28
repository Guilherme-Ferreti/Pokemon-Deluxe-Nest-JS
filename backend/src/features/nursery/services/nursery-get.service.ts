import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, eq, gt, isNull } from 'drizzle-orm';
import { InventoryItemType } from '../../../common/types/inventory-item-type.enum.js';
import gameConfig from '../../../config/game.config.js';
import { incubations } from '../../../database/schemas/incubations.schema.js';
import { inventoryItems } from '../../../database/schemas/inventory-items.schema.js';
import { pokeballs } from '../../../database/schemas/pokeballs.schema.js';
import { species } from '../../../database/schemas/species.schema.js';
import type { Database } from '../../../database/types.js';
import type { AuthUser } from '../../auth/session-auth.provider.js';
import {
  displayFrontSprite,
  displayName,
} from '../../pokemon/mechanics/appearance.js';
import { incubatorPrice } from '../mechanics/incubator-price.js';
import {
  IncubatorStatus,
  incubatorStatus,
} from '../mechanics/incubator-status.js';

type ActiveIncubation = Awaited<
  ReturnType<NurseryGetService['listActiveIncubations']>
>[number];

@Injectable()
export class NurseryGetService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  async getNursery(user: AuthUser) {
    const purchasedIndexes = user.purchasedIncubatorIndexes;

    return {
      incubators: await this.listIncubators(user.id, purchasedIndexes),
      nextIncubatorPrice: incubatorPrice(
        purchasedIndexes.length,
        this.game.incubation.priceStep,
      ),
      pokeballs: await this.listOwnedPokeballs(user.id),
    };
  }

  private async listIncubators(userId: string, purchasedIndexes: number[]) {
    const active = await this.listActiveIncubations(userId);

    return Array.from({ length: this.game.user.maxIncubators }, (_, offset) => {
      const index = offset + 1;
      const incubation = active.find(
        ({ incubatorIndex }) => incubatorIndex === index,
      );
      const status = incubatorStatus(
        purchasedIndexes.includes(index),
        incubation,
      );

      return {
        index,
        status,
        startedAt: incubation?.createdAt ?? null,
        readyToHatchAt: incubation?.readyToHatchAt ?? null,
        pokemon:
          incubation && status === IncubatorStatus.ReadyToCatch
            ? this.revealPokemon(incubation)
            : null,
      };
    });
  }

  private listActiveIncubations(userId: string) {
    return this.db
      .select({
        incubatorIndex: incubations.incubatorIndex,
        gender: incubations.gender,
        isShiny: incubations.isShiny,
        createdAt: incubations.createdAt,
        readyToHatchAt: incubations.readyToHatchAt,
        hatchedAt: incubations.hatchedAt,
        species: { name: species.name, sprites: species.sprites },
      })
      .from(incubations)
      .innerJoin(species, eq(species.id, incubations.speciesId))
      .where(and(eq(incubations.userId, userId), isNull(incubations.caughtAt)));
  }

  private revealPokemon({ species, gender, isShiny }: ActiveIncubation) {
    return {
      name: displayName(species.name, isShiny),
      frontSprite: displayFrontSprite(species.sprites, gender, isShiny),
      gender,
    };
  }

  private listOwnedPokeballs(userId: string) {
    return this.db
      .select({
        id: pokeballs.id,
        name: pokeballs.name,
        sprite: pokeballs.sprite,
        quantity: inventoryItems.quantity,
      })
      .from(inventoryItems)
      .innerJoin(pokeballs, eq(pokeballs.id, inventoryItems.itemId))
      .where(
        and(
          eq(inventoryItems.userId, userId),
          eq(inventoryItems.itemType, InventoryItemType.Pokeball),
          gt(inventoryItems.quantity, 0),
        ),
      )
      .orderBy(asc(pokeballs.name));
  }
}
