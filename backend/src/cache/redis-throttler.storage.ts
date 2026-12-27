import { Inject, Injectable, Logger } from '@nestjs/common';
import type { ThrottlerStorage } from '@nestjs/throttler';
import type { RedisClientType } from '@keyv/redis';
import { REDIS_CLIENT } from './redis.constants.js';

const INCREMENT_SCRIPT = `
local ttl, limit, blockDuration = tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3])
local hits = redis.call('INCR', KEYS[1])

if hits == 1 then
  redis.call('PEXPIRE', KEYS[1], ttl)
end

if hits == limit + 1 and blockDuration > 0 then
  redis.call('PEXPIRE', KEYS[1], blockDuration)
end

return { hits, redis.call('PTTL', KEYS[1]) }
`;

@Injectable()
export class RedisThrottlerStorage implements ThrottlerStorage {
  private readonly logger = new Logger(RedisThrottlerStorage.name);

  constructor(@Inject(REDIS_CLIENT) private readonly redis: RedisClientType) {}

  async increment(
    key: string,
    ttl: number,
    limit: number,
    blockDuration: number,
  ) {
    let totalHits = 0;
    let remaining = ttl;

    try {
      [totalHits, remaining] = (await this.redis.eval(INCREMENT_SCRIPT, {
        keys: [`rate-limit:${key}`],
        arguments: [ttl, limit, blockDuration].map(String),
      })) as [number, number];
    } catch (error) {
      this.logger.error(`Request not rate limited: ${String(error)}`);
    }

    const timeToExpire = Math.ceil(remaining / 1000);
    const isBlocked = totalHits > limit;

    return {
      totalHits,
      timeToExpire,
      isBlocked,
      timeToBlockExpire: isBlocked ? timeToExpire : 0,
    };
  }
}
