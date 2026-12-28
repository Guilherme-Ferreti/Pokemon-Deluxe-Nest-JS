import { describe, expect, it } from 'vitest';
import gameConfig from '../../../../src/config/game.config.js';
import { tmPrice } from '../../../../src/features/shop/mechanics/tm-price.js';

const { tmPrices } = gameConfig().shop;

describe('tmPrice', () => {
  it.each([
    [1, 2000],
    [59, 2000],
    [60, 5000],
    [89, 5000],
    [90, 10000],
  ])('prices a move with %i power at %i', (power, price) => {
    expect(tmPrice({ power }, tmPrices)).toBe(price);
  });

  it('prices a status move at 3000', () => {
    expect(tmPrice({ power: null }, tmPrices)).toBe(3000);
  });
});
