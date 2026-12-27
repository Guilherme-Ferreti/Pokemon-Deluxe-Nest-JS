import { createCache } from 'cache-manager';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CacheService } from '../../../src/cache/cache.service.js';

describe('CacheService', () => {
  let service: CacheService;

  beforeEach(() => {
    service = new CacheService(createCache());
  });

  it.each([[['a']], [{ a: 1 }], [0], [false], [''], [[]], [null]])(
    'runs the query once for %j',
    async (value) => {
      const query = vi.fn().mockResolvedValue(value);

      expect(await service.remember('key', 1000, query)).toEqual(value);
      expect(await service.remember('key', 1000, query)).toEqual(value);
      expect(query).toHaveBeenCalledOnce();
    },
  );

  it('does not cache undefined', async () => {
    const query = vi.fn().mockResolvedValue(undefined);

    expect(await service.remember('key', 1000, query)).toBeUndefined();
    await service.remember('key', 1000, query);
    expect(query).toHaveBeenCalledTimes(2);
  });

  it('runs the query again when the time is up', async () => {
    const query = vi.fn().mockResolvedValue(['a']);

    await service.remember('key', 20, query);
    await new Promise((resolve) => setTimeout(resolve, 50));
    await service.remember('key', 20, query);

    expect(query).toHaveBeenCalledTimes(2);
  });

  it('keeps each key apart', async () => {
    await service.remember('a', 1000, () => Promise.resolve(1));

    expect(await service.remember('b', 1000, () => Promise.resolve(2))).toBe(2);
  });
});
