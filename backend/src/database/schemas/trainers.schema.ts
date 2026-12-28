import {
  index,
  integer,
  pgEnum,
  smallint,
  snakeCase,
  varchar,
} from 'drizzle-orm/pg-core';
import { Region } from '../../common/types/region.enum.js';
import { TrainerCategory } from '../../common/types/trainer-category.enum.js';
import { TrainerRole } from '../../common/types/trainer-role.enum.js';
import { id, timestamps } from './columns.helpers.js';
import { pokemonTypeEnum } from './species.schema.js';

export const regionEnum = pgEnum('region', Region);
export const trainerRoleEnum = pgEnum('trainer_role', TrainerRole);
export const trainerCategoryEnum = pgEnum('trainer_category', TrainerCategory);

export type Trainer = typeof trainers.$inferSelect;
export type NewTrainer = typeof trainers.$inferInsert;

export const trainers = snakeCase.table(
  'trainers',
  {
    id,
    slug: varchar({ length: 50 }).notNull().unique(),
    name: varchar({ length: 50 }).notNull(),
    trainerClass: varchar({ length: 50 }).notNull(),
    sprite: varchar({ length: 255 }),
    role: trainerRoleEnum().notNull(),
    category: trainerCategoryEnum(),
    region: regionEnum(),
    badgeName: varchar({ length: 50 }),
    gymType: pokemonTypeEnum(),
    position: smallint().notNull().default(0),
    payout: integer().notNull(),
    ...timestamps,
  },
  (table) => [
    index('trainers_role_region_position_idx').on(
      table.role,
      table.region,
      table.position,
    ),
  ],
);
