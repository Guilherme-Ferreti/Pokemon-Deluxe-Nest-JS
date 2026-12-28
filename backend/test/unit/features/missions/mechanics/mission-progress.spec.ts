import { Area } from '../../../../../src/common/types/area.enum.js';
import type { MissionGoalParameters } from '../../../../../src/common/types/mission-goal-parameters.js';
import { MissionGoal } from '../../../../../src/common/types/mission-goal.enum.js';
import { PokemonType } from '../../../../../src/common/types/pokemon-type.enum.js';
import { progressAfter } from '../../../../../src/features/missions/mechanics/mission-progress.js';

const mission = (
  goal: MissionGoal,
  progress: number,
  target: number,
  goalParameters: MissionGoalParameters = {},
) => ({ goal, progress, target, goalParameters });

const wildCatch = {
  speciesId: 'species-id',
  types: [PokemonType.Water, PokemonType.Flying],
  area: Area.Coast,
  level: 50,
  isShiny: false,
  isLegendary: false,
};

describe('progressAfter', () => {
  it('adds up what is counted, up to the target', () => {
    const goal = MissionGoal.SpendMoney;

    expect(progressAfter(mission(goal, 2, 10), { goal })).toBe(3);
    expect(progressAfter(mission(goal, 2, 10), { goal, amount: 5 })).toBe(7);
    expect(progressAfter(mission(goal, 2, 10), { goal, amount: 50 })).toBe(10);
  });

  it('keeps the best value of a goal to reach', () => {
    const goal = MissionGoal.ReachLevel;

    expect(progressAfter(mission(goal, 40, 100), { goal, amount: 45 })).toBe(
      45,
    );
    expect(progressAfter(mission(goal, 40, 100), { goal, amount: 12 })).toBe(
      40,
    );
  });

  it('ignores another goal', () => {
    expect(
      progressAfter(mission(MissionGoal.HatchEggs, 1, 2), {
        goal: MissionGoal.WinBattles,
      }),
    ).toBe(1);
  });

  it.each<[MissionGoal, MissionGoalParameters, boolean]>([
    [MissionGoal.CatchPokemonOfType, { type: PokemonType.Flying }, true],
    [MissionGoal.CatchPokemonOfType, { type: PokemonType.Fire }, false],
    [MissionGoal.CatchPokemonInArea, { area: Area.Coast }, true],
    [MissionGoal.CatchPokemonInArea, { area: Area.Cave }, false],
    [MissionGoal.CatchPokemonAtLevel, { level: 50 }, true],
    [MissionGoal.CatchPokemonAtLevel, { level: 51 }, false],
  ])('checks the catch for %s %o', (goal, parameters, isAdvanced) => {
    expect(
      progressAfter(mission(goal, 0, 3, parameters), { goal, wildCatch }),
    ).toBe(isAdvanced ? 1 : 0);
  });
});
