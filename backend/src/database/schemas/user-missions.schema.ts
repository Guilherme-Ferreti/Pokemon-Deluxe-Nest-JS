import { sql } from 'drizzle-orm';
import {
  check,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  snakeCase,
  timestamp,
  unique,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { MissionDifficulty } from '../../common/types/mission-difficulty.enum.js';
import type { MissionGoalParameters } from '../../common/types/mission-goal-parameters.js';
import { MissionGoal } from '../../common/types/mission-goal.enum.js';
import { MissionKind } from '../../common/types/mission-kind.enum.js';
import type { MissionReward } from '../../common/types/mission-reward.js';
import { id, timestamps } from './columns.helpers.js';
import { users } from './users.schema.js';

export const missionKindEnum = pgEnum('mission_kind', MissionKind);
export const missionGoalEnum = pgEnum('mission_goal', MissionGoal);
export const missionDifficultyEnum = pgEnum(
  'mission_difficulty',
  MissionDifficulty,
);

export type UserMission = typeof userMissions.$inferSelect;
export type NewUserMission = typeof userMissions.$inferInsert;

export const userMissions = snakeCase.table(
  'user_missions',
  {
    id,
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    kind: missionKindEnum().notNull(),
    achievementSlug: varchar({ length: 50 }),
    date: date(),
    difficulty: missionDifficultyEnum(),
    description: varchar({ length: 255 }).notNull(),
    goal: missionGoalEnum().notNull(),
    goalParameters: jsonb()
      .$type<MissionGoalParameters>()
      .notNull()
      .default({}),
    target: integer().notNull(),
    progress: integer().notNull().default(0),
    reward: jsonb().$type<MissionReward>().notNull(),
    completedAt: timestamp({ withTimezone: true }),
    claimedAt: timestamp({ withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    unique('user_missions_user_id_achievement_slug_unique').on(
      table.userId,
      table.achievementSlug,
    ),
    unique('user_missions_user_id_date_difficulty_unique').on(
      table.userId,
      table.date,
      table.difficulty,
    ),
    index('user_missions_user_id_kind_idx').on(table.userId, table.kind),
    check(
      'user_missions_progress_range',
      sql`${table.progress} between 0 and ${table.target}`,
    ),
  ],
);
