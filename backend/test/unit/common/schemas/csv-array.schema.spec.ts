import { describe, expect, it } from 'vitest';
import z from 'zod';
import { csvArray } from '../../../../src/common/schemas/csv-array.schema.js';

const letters = z.enum(['a', 'b', 'c']);

describe('csvArray', () => {
  it.each([
    ['a', ['a']],
    ['a,b,c', ['a', 'b', 'c']],
    [' a , b ', ['a', 'b']],
    ['a,,b,', ['a', 'b']],
    ['', []],
  ])('parses "%s"', (value, expected) => {
    expect(csvArray(letters).parse(value)).toEqual(expected);
  });

  it('rejects a value with an invalid item', () => {
    expect(csvArray(letters).safeParse('a,z').success).toBe(false);
  });

  it('rejects a value that is not a string', () => {
    expect(csvArray(letters).safeParse(['a']).success).toBe(false);
  });

  it('limits the number of items when max is given', () => {
    const schema = csvArray(letters, { max: 2 });

    expect(schema.parse('a,b')).toEqual(['a', 'b']);
    expect(schema.safeParse('a,b,c').success).toBe(false);
  });
});
