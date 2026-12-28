import { date, snakeCase, uuid } from 'drizzle-orm/pg-core';
import { id } from './columns.helpers.js';

export type TmRotation = typeof tmRotations.$inferSelect;
export type NewTmRotation = typeof tmRotations.$inferInsert;

export const tmRotations = snakeCase.table('tm_rotations', {
  id,
  date: date().notNull().unique(),
  moveIds: uuid().array().notNull(),
});
