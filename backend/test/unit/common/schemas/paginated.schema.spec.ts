import { describe, expect, it } from 'vitest';
import z from 'zod';
import { paginated } from '../../../../src/common/schemas/paginated.schema.js';

const schema = paginated(z.object({ id: z.number() }));

const page = {
  currentPage: 1,
  lastPage: 1,
  perPage: 50,
  from: 1,
  to: 1,
  total: 1,
  data: [{ id: 1 }],
};

describe('paginated', () => {
  it('applies the item schema to each row', () => {
    expect(
      schema.parse({ ...page, data: [{ id: 1, secret: 'hidden' }] }),
    ).toEqual(page);
  });

  it('accepts an empty page', () => {
    const empty = { ...page, from: null, to: null, total: 0, data: [] };

    expect(schema.parse(empty)).toEqual(empty);
  });

  it('rejects a row that does not match the item schema', () => {
    expect(schema.safeParse({ ...page, data: [{ id: 'x' }] }).success).toBe(
      false,
    );
  });
});
