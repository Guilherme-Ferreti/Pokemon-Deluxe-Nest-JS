import { Logger } from '@nestjs/common';
import type { RedisClientType } from '@keyv/redis';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RedisThrottlerStorage } from '../../../src/cache/redis-throttler.storage.js';

describe('RedisThrottlerStorage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lets requests through and logs it while Redis is unavailable', async () => {
    const log = vi.spyOn(Logger.prototype, 'error').mockReturnValue();
    const redis = {
      eval: vi.fn().mockRejectedValue(new Error('The client is offline')),
    } as unknown as RedisClientType;

    const record = await new RedisThrottlerStorage(redis).increment(
      'key',
      60_000,
      30,
      60_000,
    );

    expect(record).toEqual({
      totalHits: 0,
      timeToExpire: 60,
      isBlocked: false,
      timeToBlockExpire: 0,
    });
    expect(log).toHaveBeenCalledOnce();
  });
});
