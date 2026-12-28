import { describe, expect, it } from 'vitest';
import gameConfig from '../../../../../src/config/game.config.js';
import { describeStats } from '../../../../../src/features/pokemon/mechanics/stats.js';

const config = gameConfig().pokemon;

const values = (level: number, boost: number, isShiny: boolean) => {
  const { hp, attack, damageTaken } = describeStats(
    { level, boost, isShiny },
    config,
  );

  return [hp.value, attack.value, damageTaken.value];
};

describe('describeStats', () => {
  it.each([
    [1, 0, false, [40, 0.14, 1]],
    [100, 0, false, [400, 1.43, 1]],
    [100, 100, false, [800, 2.86, 0.5]],
    [100, 0, true, [500, 1.79, 0.75]],
    [100, 25, true, [625, 2.23, 0.6]],
    [1, 1, false, [40, 0.14, 0.99]],
    [1, 2, false, [41, 0.15, 0.98]],
  ])('level %i, +%i, shiny %s', (level, boost, isShiny, expected) => {
    expect(values(level, boost, isShiny)).toEqual(expected);
  });

  it('lists the parts of each stat', () => {
    const shiny = { level: 100, boost: 20, isShiny: true };

    expect(describeStats(shiny, config).damageTaken).toEqual({
      value: 0.63,
      base: 1,
      boostMultiplier: 0.83,
      shinyMultiplier: 0.75,
    });
    expect(
      describeStats({ ...shiny, isShiny: false }, config).hp.shinyMultiplier,
    ).toBeNull();
  });
});
