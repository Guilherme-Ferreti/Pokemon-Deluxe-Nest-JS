import { sql } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  snakeCase,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { TowerRunStatus } from '../../common/types/tower-run-status.enum.js';
import type { TowerTeamMember } from '../../common/types/tower-team-member.js';
import { battles } from './battles.schema.js';
import { id, timestamps } from './columns.helpers.js';
import { users } from './users.schema.js';

export const towerRunStatusEnum = pgEnum('tower_run_status', TowerRunStatus);

export type TowerRun = typeof towerRuns.$inferSelect;
export type NewTowerRun = typeof towerRuns.$inferInsert;

export const towerRuns = snakeCase.table(
  'tower_runs',
  {
    id,
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    battleId: uuid()
      .unique()
      .references(() => battles.id, { onDelete: 'set null' }),
    status: towerRunStatusEnum().notNull().default(TowerRunStatus.Active),
    floor: integer().notNull().default(1),
    team: jsonb().$type<TowerTeamMember[]>().notNull(),
    battlePointsEarned: integer().notNull().default(0),
    isNewBest: boolean().notNull().default(false),
    ...timestamps,
  },
  (table) => [
    uniqueIndex('tower_runs_user_id_active_unique')
      .on(table.userId)
      .where(sql`${table.status} = 'active'`),
  ],
);
