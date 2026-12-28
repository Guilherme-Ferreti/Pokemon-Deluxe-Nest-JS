import {
  index,
  integer,
  snakeCase,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';
import { id, timestamps } from './columns.helpers.js';
import { trainers } from './trainers.schema.js';
import { users } from './users.schema.js';

export type TrainerVictory = typeof trainerVictories.$inferSelect;
export type NewTrainerVictory = typeof trainerVictories.$inferInsert;

export const trainerVictories = snakeCase.table(
  'trainer_victories',
  {
    id,
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    trainerId: uuid()
      .notNull()
      .references(() => trainers.id, { onDelete: 'cascade' }),
    wins: integer().notNull().default(0),
    firstWonAt: timestamp({ withTimezone: true }).notNull(),
    ...timestamps,
  },
  (table) => [
    unique('trainer_victories_user_id_trainer_id_unique').on(
      table.userId,
      table.trainerId,
    ),
    index('trainer_victories_trainer_id_idx').on(table.trainerId),
  ],
);
