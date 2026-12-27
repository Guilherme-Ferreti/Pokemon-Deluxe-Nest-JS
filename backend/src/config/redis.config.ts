import { registerAs } from '@nestjs/config';
import type { RedisClientOptions } from '@keyv/redis';

export default registerAs(
  'redis',
  () =>
    ({
      url: process.env.REDIS_URL!,
      disableOfflineQueue: true,
    }) satisfies RedisClientOptions,
);
