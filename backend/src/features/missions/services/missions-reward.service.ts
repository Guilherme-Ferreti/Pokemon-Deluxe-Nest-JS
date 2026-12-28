import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { and, arrayContains, eq, inArray, sql } from 'drizzle-orm';
import { InventoryItemType } from '../../../common/types/inventory-item-type.enum.js';
import type {
  FixedRewardItem,
  MissionReward,
  RandomRewardItem,
} from '../../../common/types/mission-reward.js';
import { RewardItemPool } from '../../../common/types/reward-item-pool.enum.js';
import { SpeciesTrait } from '../../../common/types/species-trait.enum.js';
import gameConfig from '../../../config/game.config.js';
import { evolutionItems } from '../../../database/schemas/evolutions-items.schema.js';
import { inventoryItems } from '../../../database/schemas/inventory-items.schema.js';
import { moves } from '../../../database/schemas/moves.schema.js';
import { pokeballs } from '../../../database/schemas/pokeballs.schema.js';
import { specialItems } from '../../../database/schemas/special-items.schema.js';
import { speciesEvolutions } from '../../../database/schemas/species-evolutions.schema.js';
import { species } from '../../../database/schemas/species.schema.js';
import type { Database, Transaction } from '../../../database/types.js';
import { MoneyService } from '../../economy/services/money.service.js';
import { toTmItem } from '../../inventory/mechanics/tm.js';
import { InventoryService } from '../../inventory/services/inventory.service.js';
import { RewardOverflowException } from '../exceptions/reward-overflow.exception.js';
import { rewardItemLabel } from '../mechanics/reward-label.js';

export interface Item {
  id: string;
  itemType: InventoryItemType;
  slug: string;
  name: string;
  sprite: string | null;
}

export interface GivenItem extends Item {
  quantity: number;
  fittingQuantity: number;
}

const isRandom = (
  item: FixedRewardItem | RandomRewardItem,
): item is RandomRewardItem => 'randomPool' in item;

const overflowingItemsOf = (items: GivenItem[]) =>
  items
    .filter(({ quantity, fittingQuantity }) => quantity > fittingQuantity)
    .map((item) => rewardItemLabel(item, item.quantity - item.fittingQuantity));

@Injectable()
export class MissionsRewardService {
  constructor(
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly moneyService: MoneyService,
    private readonly inventoryService: InventoryService,
  ) {}

  /** The items of each reward, and the ones the player has no room for. */
  async describeRewards(
    db: Database | Transaction,
    userId: string,
    rewards: MissionReward[],
  ) {
    const fixedItems = rewards.flatMap(({ items }) =>
      items.flatMap((item) => (isRandom(item) ? [] : item)),
    );
    const givenItems = await this.listGivenItems(db, userId, fixedItems);

    return rewards.map(({ money, items }) => ({
      reward: {
        money,
        items: items.map((item) =>
          isRandom(item) ? item : givenItems[fixedItems.indexOf(item)],
        ),
      },
      overflowingItems: overflowingItemsOf(
        givenItems.filter((_item, index) => items.includes(fixedItems[index])),
      ),
    }));
  }

  /** The player must be locked. */
  async giveReward(
    tx: Transaction,
    userId: string,
    { money, items }: MissionReward,
    acceptOverflow: boolean,
  ) {
    const rolledItems: FixedRewardItem[] = [];

    for (const item of items) {
      rolledItems.push(isRandom(item) ? await this.rollItem(tx, item) : item);
    }

    const givenItems = await this.listGivenItems(tx, userId, rolledItems);
    const overflowingItems = overflowingItemsOf(givenItems);

    if (overflowingItems.length > 0 && !acceptOverflow) {
      throw new RewardOverflowException(overflowingItems);
    }

    if (money > 0) await this.moneyService.add(tx, userId, money);

    for (const { id, itemType, fittingQuantity } of givenItems) {
      if (fittingQuantity === 0) continue;

      await this.inventoryService.addItem(tx, {
        userId,
        itemType,
        itemId: id,
        quantity: fittingQuantity,
      });
    }

    return { money, items: givenItems };
  }

  private async listGivenItems(
    db: Database | Transaction,
    userId: string,
    rewardItems: FixedRewardItem[],
  ): Promise<GivenItem[]> {
    const items = await this.listItems(db, rewardItems);
    const held = await this.listHeldQuantities(db, userId, items);
    const { maxStack } = this.game.inventory;

    return rewardItems.map(({ itemType, slug, quantity }) => {
      const item = items.find(
        (one) => one.itemType === itemType && one.slug === slug,
      );

      if (!item) throw new Error(`Reward item "${slug}" does not exist.`);

      const room = maxStack - (held.get(item.id) ?? 0);

      return { ...item, quantity, fittingQuantity: Math.min(quantity, room) };
    });
  }

  private async listHeldQuantities(
    db: Database | Transaction,
    userId: string,
    items: Item[],
  ) {
    const held = await db
      .select({
        itemId: inventoryItems.itemId,
        quantity: inventoryItems.quantity,
      })
      .from(inventoryItems)
      .where(
        and(
          eq(inventoryItems.userId, userId),
          inArray(
            inventoryItems.itemId,
            items.map(({ id }) => id),
          ),
        ),
      );

    return new Map(held.map(({ itemId, quantity }) => [itemId, quantity]));
  }

  private async listItems(
    db: Database | Transaction,
    rewardItems: FixedRewardItem[],
  ) {
    const items: Item[] = [];

    for (const itemType of new Set(rewardItems.map((item) => item.itemType))) {
      const slugs = rewardItems
        .filter((item) => item.itemType === itemType)
        .map(({ slug }) => slug);

      items.push(...(await this.listItemsOfType(db, itemType, slugs)));
    }

    return items;
  }

  private async listItemsOfType(
    db: Database | Transaction,
    itemType: InventoryItemType,
    slugs: string[],
  ): Promise<Item[]> {
    if (itemType === InventoryItemType.Tm) {
      const tms = await db
        .select({
          id: moves.id,
          slug: moves.slug,
          name: moves.name,
          type: moves.type,
          power: moves.power,
          tmCode: moves.tmCode,
        })
        .from(moves)
        .where(inArray(moves.slug, slugs));

      return tms.map((tm) => ({ ...toTmItem(tm), id: tm.id, itemType }));
    }

    const table = {
      [InventoryItemType.Pokeball]: pokeballs,
      [InventoryItemType.EvolutionItem]: evolutionItems,
      [InventoryItemType.SpecialItem]: specialItems,
    }[itemType];

    const items = await db
      .select({
        id: table.id,
        slug: table.slug,
        name: table.name,
        sprite: table.sprite,
      })
      .from(table)
      .where(inArray(table.slug, slugs));

    return items.map((item) => ({ ...item, itemType }));
  }

  private async rollItem(
    tx: Transaction,
    { randomPool, quantity }: RandomRewardItem,
  ): Promise<FixedRewardItem> {
    const [picked] =
      randomPool === RewardItemPool.MegaStone
        ? await this.pickMegaStone(tx)
        : await this.pickTm(tx, randomPool);

    if (!picked) throw new Error(`The "${randomPool}" pool has no items.`);

    return {
      itemType:
        randomPool === RewardItemPool.MegaStone
          ? InventoryItemType.EvolutionItem
          : InventoryItemType.Tm,
      slug: picked.slug,
      quantity,
    };
  }

  private pickMegaStone(tx: Transaction) {
    const megaStoneIds = tx
      .select({ id: speciesEvolutions.evolutionItemId })
      .from(speciesEvolutions)
      .innerJoin(species, eq(species.id, speciesEvolutions.intoSpeciesId))
      .where(arrayContains(species.traits, [SpeciesTrait.Mega]));

    return tx
      .select({ slug: evolutionItems.slug })
      .from(evolutionItems)
      .where(inArray(evolutionItems.id, megaStoneIds))
      .orderBy(sql`random()`)
      .limit(1);
  }

  private pickTm(
    tx: Transaction,
    pool: Exclude<RewardItemPool, RewardItemPool.MegaStone>,
  ) {
    return tx
      .select({ slug: moves.slug })
      .from(moves)
      .where(
        and(
          eq(moves.isZMove, pool === RewardItemPool.ZMoveTm),
          eq(moves.isDynamaxMove, pool === RewardItemPool.DynamaxTm),
        ),
      )
      .orderBy(sql`random()`)
      .limit(1);
  }
}
