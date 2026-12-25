import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  date,
  integer,
  jsonb,
  snakeCase,
  timestamp,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/pg-core';
import gameConfig from '../../config/game.config.js';
import { id, timestamps } from './columns.helpers.js';

const { topFloor } = gameConfig().battleTower;

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export const users = snakeCase.table(
  'users',
  {
    id,
    name: varchar({ length: 20 }).notNull(),
    email: varchar({ length: 255 }).notNull().unique(),
    emailVerifiedAt: timestamp({ withTimezone: true }),
    password: varchar({ length: 255 }).notNull(),
    purchasedIncubatorIndexes: jsonb().$type<number[]>().notNull().default([]),
    money: integer().notNull().default(0),
    missionStreak: integer().notNull().default(0),
    streakLastCompletedOn: date(),
    lastRerollOn: date(),
    isXpShareEnabled: boolean().notNull().default(false),
    bestTowerFloor: integer().notNull().default(0),
    battlePoints: integer().notNull().default(0),
    ...timestamps,
  },
  (table) => [
    uniqueIndex('users_name_lower_unique').on(sql`lower(${table.name})`),
    check('users_money_not_negative', sql`${table.money} >= 0`),
    check(
      'users_mission_streak_not_negative',
      sql`${table.missionStreak} >= 0`,
    ),
    check(
      'users_best_tower_floor_range',
      sql`${table.bestTowerFloor} between 0 and ${sql.raw(String(topFloor))}`,
    ),
    check('users_battle_points_not_negative', sql`${table.battlePoints} >= 0`),
  ],
);
