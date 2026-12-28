import { addDays } from '../../../common/utils/day.js';
import type { User } from '../../../database/schemas/users.schema.js';

type StreakOwner = Pick<User, 'missionStreak' | 'streakLastCompletedOn'>;

export const streakAfterFinishing = (
  { missionStreak, streakLastCompletedOn }: StreakOwner,
  today: string,
) => (streakLastCompletedOn === addDays(today, -1) ? missionStreak + 1 : 1);

/** A streak is lost once a whole day went by without finishing the dailies. */
export const currentStreak = (
  { missionStreak, streakLastCompletedOn }: StreakOwner,
  today: string,
) =>
  streakLastCompletedOn === today ||
  streakLastCompletedOn === addDays(today, -1)
    ? missionStreak
    : 0;
