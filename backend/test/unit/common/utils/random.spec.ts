import { describe, expect, it } from 'vitest';
import { random } from '../../../../src/common/utils/random.js';

const roll = <T>(rolled: () => T) => Array.from({ length: 500 }, rolled);

describe('random', () => {
  it('never succeeds at 0% and always at 100%', () => {
    expect(roll(() => random.chance(0))).not.toContain(true);
    expect(roll(() => random.chance(100))).not.toContain(false);
  });

  it('rolls integers over the whole range, both ends included', () => {
    expect(new Set(roll(() => random.integer(1, 3)))).toEqual(
      new Set([1, 2, 3]),
    );
  });

  it('rolls floats within the range', () => {
    const floats = roll(() => random.float(0.85, 1));

    expect(Math.min(...floats)).toBeGreaterThanOrEqual(0.85);
    expect(Math.max(...floats)).toBeLessThanOrEqual(1);
  });

  it('picks any of the items', () => {
    expect(new Set(roll(() => random.pick(['a', 'b'])))).toEqual(
      new Set(['a', 'b']),
    );
  });
});
