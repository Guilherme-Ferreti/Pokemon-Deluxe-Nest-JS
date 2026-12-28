import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgEnum,
  snakeCase,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import type { BattleState } from '../../common/schemas/battle-state.schema.js';
import { BattleStatus } from '../../common/types/battle-status.enum.js';
import { BattleType } from '../../common/types/battle-type.enum.js';
import { id, timestamps } from './columns.helpers.js';
import { users } from './users.schema.js';

export const battleTypeEnum = pgEnum('battle_type', BattleType);
export const battleStatusEnum = pgEnum('battle_status', BattleStatus);

export type Battle = typeof battles.$inferSelect;
export type NewBattle = typeof battles.$inferInsert;

export const battles = snakeCase.table(
  'battles',
  {
    id,
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    type: battleTypeEnum().notNull(),
    status: battleStatusEnum().notNull().default(BattleStatus.Ongoing),
    state: jsonb().$type<BattleState>().notNull(),
    ...timestamps,
  },
  (table) => [
    index('battles_user_id_status_idx').on(table.userId, table.status),
    uniqueIndex('battles_user_id_ongoing_unique')
      .on(table.userId)
      .where(sql`${table.status} = 'ongoing'`),
  ],
);
