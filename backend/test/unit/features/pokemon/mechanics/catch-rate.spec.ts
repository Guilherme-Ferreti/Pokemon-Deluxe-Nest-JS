import { describe, expect, it } from 'vitest';
import { wildCatchRatePercentage } from '../../../../../src/features/pokemon/mechanics/catch-rate.js';

describe('wildCatchRatePercentage', () => {
  it.each([
    [255, 100],
    [45, 17.65],
    [3, 1.18],
  ])('turns a rate of %d into %d%%', (catchRate, percentage) => {
    expect(wildCatchRatePercentage({ catchRate, wildMinLevel: 2 })).toBe(
      percentage,
    );
  });

  it('has none for species not found in the wild', () => {
    expect(
      wildCatchRatePercentage({ catchRate: 45, wildMinLevel: null }),
    ).toBeNull();
  });
});
