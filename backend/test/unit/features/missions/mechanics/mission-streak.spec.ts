import {
  currentStreak,
  streakAfterFinishing,
} from '../../../../../src/features/missions/mechanics/mission-streak.js';

const TODAY = '2027-01-01';

const player = (streakLastCompletedOn: string | null) => ({
  missionStreak: 4,
  streakLastCompletedOn,
});

describe('mission streak', () => {
  it.each([
    ['2026-12-31', 5],
    ['2026-12-30', 1],
    [null, 1],
  ])('continues after %s with %i', (lastCompletedOn, streak) => {
    expect(streakAfterFinishing(player(lastCompletedOn), TODAY)).toBe(streak);
  });

  it.each([
    [TODAY, 4],
    ['2026-12-31', 4],
    ['2026-12-30', 0],
    [null, 0],
  ])('after %s is shown as %i', (lastCompletedOn, streak) => {
    expect(currentStreak(player(lastCompletedOn), TODAY)).toBe(streak);
  });
});
