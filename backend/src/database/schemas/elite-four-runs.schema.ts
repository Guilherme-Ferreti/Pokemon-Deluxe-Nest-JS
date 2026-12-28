import { sql } from 'drizzle-orm';
import {
  integer,
  pgEnum,
  smallint,
  snakeCase,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { EliteFourRunStatus } from '../../common/types/elite-four-run-status.enum.js';
import { battles } from './battles.schema.js';
import { id, timestamps } from './columns.helpers.js';
import { regionEnum } from './trainers.schema.js';
import { users } from './users.schema.js';

export const eliteFourRunStatusEnum = pgEnum(
  'elite_four_run_status',
  EliteFourRunStatus,
);

export type EliteFourRun = typeof eliteFourRuns.$inferSelect;
export type NewEliteFourRun = typeof eliteFourRuns.$inferInsert;

export const eliteFourRuns = snakeCase.table(
  'elite_four_runs',
  {
    id,
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    battleId: uuid()
      .unique()
      .references(() => battles.id, { onDelete: 'set null' }),
    region: regionEnum().notNull(),
    stage: smallint().notNull().default(1),
    status: eliteFourRunStatusEnum()
      .notNull()
      .default(EliteFourRunStatus.Active),
    championPrize: integer().notNull().default(0),
    ...timestamps,
  },
  (table) => [
    uniqueIndex('elite_four_runs_user_id_active_unique')
      .on(table.userId)
      .where(sql`${table.status} = 'active'`),
  ],
);
