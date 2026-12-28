import { Area } from '../../../../../src/common/types/area.enum.js';
import { MissionDifficulty } from '../../../../../src/common/types/mission-difficulty.enum.js';
import { MissionGoal } from '../../../../../src/common/types/mission-goal.enum.js';
import { PokemonType } from '../../../../../src/common/types/pokemon-type.enum.js';
import { random } from '../../../../../src/common/utils/random.js';
import {
  DAILY_MISSION_TEMPLATES,
  type DailyMissionTemplate,
} from '../../../../../src/features/missions/content/daily-mission-templates.js';
import {
  rollDailyMissions,
  rollReplacement,
} from '../../../../../src/features/missions/mechanics/daily-mission-roll.js';
import { scriptedRandom } from '../../battle/support/scripted-random.js';

const find = (difficulty: MissionDifficulty, goal: MissionGoal) =>
  DAILY_MISSION_TEMPLATES.find(
    (template) => template.difficulty === difficulty && template.goal === goal,
  )!;

const { Easy, Medium, Hard } = MissionDifficulty;

describe('rollDailyMissions', () => {
  it('rolls one mission of each difficulty, within the ranges', () => {
    for (let attempt = 0; attempt < 200; attempt++) {
      const missions = rollDailyMissions(DAILY_MISSION_TEMPLATES, random);

      expect(missions.map(({ difficulty }) => difficulty)).toEqual([
        Easy,
        Medium,
        Hard,
      ]);

      for (const { target, description } of missions) {
        expect(target).toBeGreaterThanOrEqual(1);
        expect(target).toBeLessThanOrEqual(15);
        expect(description).not.toMatch(/undefined| {2}|level 0/);
      }
    }
  });

  it('fills in the rolled target and parameters', () => {
    const rolls = scriptedRandom([
      find(Easy, MissionGoal.CatchPokemonOfType),
      4,
      PokemonType.Water,
      find(Medium, MissionGoal.CatchPokemonInArea),
      3,
      Area.PowerPlant,
      find(Hard, MissionGoal.CatchPokemonAtLevel),
      1,
      55,
    ]);

    const missions = rollDailyMissions(DAILY_MISSION_TEMPLATES, rolls);

    expect(
      missions.map(({ description, goalParameters }) => [
        description,
        goalParameters,
      ]),
    ).toEqual([
      ['Catch 4 Water Pokémon', { type: 'water' }],
      ['Catch 3 Pokémon in the Power Plant', { area: 'power-plant' }],
      ['Catch a Pokémon at level 55 or higher', { level: 55 }],
    ]);
    rolls.expectAllRollsUsed();
  });

  it.each([
    [1, 'Hatch 1 egg'],
    [2, 'Hatch 2 eggs'],
  ])('describes a target of %i', (target, description) => {
    const template = find(Easy, MissionGoal.HatchEggs);
    const mission = rollReplacement(
      [template],
      { difficulty: Easy, goal: MissionGoal.HatchEggs },
      scriptedRandom([template, target]),
    );

    expect(mission.description).toBe(description);
  });

  it('refuses a difficulty without a template', () => {
    expect(() => rollDailyMissions([], random)).toThrow(
      'No daily mission template is easy.',
    );
  });
});

describe('rollReplacement', () => {
  it('rolls another goal of the same difficulty', () => {
    const replaced = { difficulty: Hard, goal: MissionGoal.WinTrainerBattles };

    for (let attempt = 0; attempt < 50; attempt++) {
      const { difficulty, goal } = rollReplacement(
        DAILY_MISSION_TEMPLATES,
        replaced,
        random,
      );

      expect(difficulty).toBe(Hard);
      expect(goal).not.toBe(replaced.goal);
    }
  });

  it('keeps the goal when no other template has the difficulty', () => {
    const templates: DailyMissionTemplate[] = [
      find(Hard, MissionGoal.ClimbTowerFloors),
      find(Easy, MissionGoal.HatchEggs),
    ];

    expect(
      rollReplacement(
        templates,
        { difficulty: Hard, goal: MissionGoal.ClimbTowerFloors },
        random,
      ).goal,
    ).toBe(MissionGoal.ClimbTowerFloors);
  });
});
