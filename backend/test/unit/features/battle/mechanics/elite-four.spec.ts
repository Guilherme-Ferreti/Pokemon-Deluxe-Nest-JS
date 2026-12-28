import { describe, expect, it } from 'vitest';
import { EliteFourRunStatus } from '../../../../../src/common/types/elite-four-run-status.enum.js';
import { TrainerRole } from '../../../../../src/common/types/trainer-role.enum.js';
import {
  describeSteps,
  stageOf,
} from '../../../../../src/features/battle/mechanics/elite-four.js';

const champion = { name: 'Alaric', role: TrainerRole.Champion, position: 1 };
const members = ['Halvard', 'Ines', 'Tobiah', 'Verena'].map((name, index) => ({
  name,
  role: TrainerRole.EliteFour,
  position: index + 1,
}));

describe('stageOf', () => {
  it('puts the Champion after the four members', () => {
    expect([...members, champion].map(stageOf)).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('describeSteps', () => {
  const describeRun = (stage: number, status: EliteFourRunStatus) =>
    describeSteps({ stage, status }, [champion, ...members]).map(
      ({ name, isBeaten, isCurrent }) =>
        `${name}${isBeaten ? ' beaten' : ''}${isCurrent ? ' current' : ''}`,
    );

  it('marks who was beaten and who comes now', () => {
    expect(describeRun(3, EliteFourRunStatus.Active)).toEqual([
      'Halvard beaten',
      'Ines beaten',
      'Tobiah current',
      'Verena',
      'Alaric',
    ]);
  });

  it('marks everyone as beaten after a won run', () => {
    expect(describeRun(5, EliteFourRunStatus.Won)).toEqual([
      'Halvard beaten',
      'Ines beaten',
      'Tobiah beaten',
      'Verena beaten',
      'Alaric beaten',
    ]);
  });
});
