import type { INestApplication } from '@nestjs/common';
import type { RedisClientType } from '@keyv/redis';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { RedisThrottlerStorage } from '../../../src/cache/redis-throttler.storage.js';
import { createApp } from '../support/create-app.js';

describe('RedisThrottlerStorage (e2e)', () => {
  let app: INestApplication;
  let redis: RedisClientType;
  let storage: RedisThrottlerStorage;

  beforeAll(async () => {
    ({ app, redis } = await createApp());
    storage = app.get(RedisThrottlerStorage, { strict: false });
  });

  afterAll(async () => {
    await app?.close();
  });

  it('blocks for the block duration once over the limit', async () => {
    const increment = () => storage.increment('block', 10_000, 2, 60_000);

    expect(await increment()).toEqual({
      totalHits: 1,
      timeToExpire: 10,
      isBlocked: false,
      timeToBlockExpire: 0,
    });
    expect(await increment()).toMatchObject({ totalHits: 2, isBlocked: false });
    expect(await increment()).toMatchObject({
      isBlocked: true,
      timeToBlockExpire: 60,
    });
  });

  it('does not extend a block with the requests it refuses', async () => {
    const increment = () => storage.increment('extend', 10_000, 1, 10_000);

    await increment();
    await increment();
    await redis.pExpire('rate-limit:extend', 5_000);

    expect(await increment()).toMatchObject({
      isBlocked: true,
      timeToBlockExpire: 5,
    });
  });

  it('starts over when the time is up', async () => {
    const increment = () => storage.increment('expire', 50, 1, 50);

    await increment();
    expect((await increment()).isBlocked).toBe(true);

    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(await increment()).toMatchObject({ totalHits: 1, isBlocked: false });
  });
});
