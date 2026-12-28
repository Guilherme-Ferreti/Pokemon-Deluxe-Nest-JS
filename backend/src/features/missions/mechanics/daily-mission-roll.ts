import { Area } from '../../../common/types/area.enum.js';
import { MissionDifficulty } from '../../../common/types/mission-difficulty.enum.js';
import type { MissionGoalParameters } from '../../../common/types/mission-goal-parameters.js';
import type { MissionGoal } from '../../../common/types/mission-goal.enum.js';
import { PokemonType } from '../../../common/types/pokemon-type.enum.js';
import type { Random } from '../../../common/utils/random.js';
import type { DailyMissionTemplate } from '../content/daily-mission-templates.js';

export const rollDailyMissions = (
  templates: DailyMissionTemplate[],
  random: Random,
) =>
  Object.values(MissionDifficulty).map((difficulty) =>
    rollMission(templatesOf(templates, difficulty), random),
  );

/** Has another goal, unless no other template has the same difficulty. */
export function rollReplacement(
  templates: DailyMissionTemplate[],
  { difficulty, goal }: { difficulty: MissionDifficulty; goal: MissionGoal },
  random: Random,
) {
  const candidates = templatesOf(templates, difficulty);
  const others = candidates.filter((template) => template.goal !== goal);

  return rollMission(others.length > 0 ? others : candidates, random);
}

function templatesOf(
  templates: DailyMissionTemplate[],
  difficulty: MissionDifficulty,
) {
  const matching = templates.filter(
    (template) => template.difficulty === difficulty,
  );

  if (matching.length === 0) {
    throw new Error(`No daily mission template is ${difficulty}.`);
  }

  return matching;
}

function rollMission(templates: DailyMissionTemplate[], random: Random) {
  const { difficulty, goal, reward, ...template } = random.pick(templates);
  const target = random.integer(...template.target);
  const goalParameters = rollParameters(template.parameters, random);
  const { type, area, level } = goalParameters;

  return {
    difficulty,
    goal,
    goalParameters,
    target,
    reward,
    description: template.describe({
      target,
      type: type ? titleOf(type) : '',
      area: area ? titleOf(area) : '',
      level: level ?? 0,
    }),
  };
}

function rollParameters(
  { type, area, level }: NonNullable<DailyMissionTemplate['parameters']> = {},
  random: Random,
): MissionGoalParameters {
  return {
    ...(type && { type: random.pick(Object.values(PokemonType)) }),
    ...(area && { area: random.pick(Object.values(Area)) }),
    ...(level && { level: random.integer(...level) }),
  };
}

/** `power-plant` is shown as `Power Plant`. */
const titleOf = (slug: string) =>
  slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
