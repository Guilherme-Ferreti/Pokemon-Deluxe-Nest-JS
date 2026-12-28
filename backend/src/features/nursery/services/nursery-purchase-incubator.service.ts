import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import gameConfig from '../../../config/game.config.js';
import { users } from '../../../database/schemas/users.schema.js';
import type { Database, Transaction } from '../../../database/types.js';
import { MoneyService } from '../../economy/services/money.service.js';
import { IncubatorAlreadyPurchasedException } from '../exceptions/incubator-already-purchased.exception.js';
import { incubatorPrice } from '../mechanics/incubator-price.js';

@Injectable()
export class NurseryPurchaseIncubatorService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly moneyService: MoneyService,
  ) {}

  async purchaseIncubator(userId: string, incubatorIndex: number) {
    return this.db.transaction(async (tx) => {
      const purchasedIndexes = await this.lockPurchasedIndexes(tx, userId);

      if (purchasedIndexes.includes(incubatorIndex)) {
        throw new IncubatorAlreadyPurchasedException(incubatorIndex);
      }

      const price = incubatorPrice(
        purchasedIndexes.length,
        this.game.incubation.priceStep,
      );

      if (price > 0) await this.moneyService.spend(tx, userId, price);

      const [user] = await tx
        .update(users)
        .set({
          purchasedIncubatorIndexes: [...purchasedIndexes, incubatorIndex],
        })
        .where(eq(users.id, userId))
        .returning({ money: users.money });

      return user;
    });
  }

  private async lockPurchasedIndexes(tx: Transaction, userId: string) {
    const [user] = await tx
      .select({ purchasedIndexes: users.purchasedIncubatorIndexes })
      .from(users)
      .where(eq(users.id, userId))
      .for('update');

    return user.purchasedIndexes;
  }
}
