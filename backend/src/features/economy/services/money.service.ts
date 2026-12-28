import { Injectable } from '@nestjs/common';
import { and, eq, gte, sql } from 'drizzle-orm';
import { users } from '../../../database/schemas/users.schema.js';
import type { Transaction } from '../../../database/types.js';
import { NotEnoughMoneyException } from '../exceptions/not-enough-money.exception.js';

@Injectable()
export class MoneyService {
  async spend(tx: Transaction, userId: string, amount: number) {
    if (amount < 1) throw new RangeError('The amount must be at least 1.');

    const [spent] = await tx
      .update(users)
      .set({ money: sql`${users.money} - ${amount}` })
      .where(and(eq(users.id, userId), gte(users.money, amount)))
      .returning({ money: users.money });

    if (!spent) throw new NotEnoughMoneyException(amount);

    return spent.money;
  }

  async add(tx: Transaction, userId: string, amount: number) {
    if (amount < 1) throw new RangeError('The amount must be at least 1.');

    await tx
      .update(users)
      .set({ money: sql`${users.money} + ${amount}` })
      .where(eq(users.id, userId));
  }
}
