import { describe, expect, it } from 'vitest';
import { haveSameIds } from '../../../../src/common/utils/have-same-ids.js';

describe('haveSameIds', () => {
  it('ignores the order', () => {
    expect(haveSameIds(['a', 'b', 'c'], ['c', 'a', 'b'])).toBe(true);
    expect(haveSameIds([], [])).toBe(true);
  });

  it.each([
    ['a missing id', ['a'], ['a', 'b']],
    ['an extra id', ['a', 'b'], ['a']],
    ['another id', ['a', 'c'], ['a', 'b']],
    ['a repeated id', ['a', 'a'], ['a', 'b']],
  ])('refuses %s', (_, ids, otherIds) => {
    expect(haveSameIds(ids, otherIds)).toBe(false);
  });
});
