import { CacheModule } from '@nestjs/cache-manager';
import { Global, Logger, Module } from '@nestjs/common';
import { ConfigModule, type ConfigType } from '@nestjs/config';
import { createClient, createKeyv, type RedisClientType } from '@keyv/redis';
import redisConfig from '../config/redis.config.js';
import { CacheService } from './cache.service.js';
import { REDIS_CLIENT } from './redis.constants.js';
import { RedisThrottlerStorage } from './redis-throttler.storage.js';

const logger = new Logger('Redis');

@Global()
@Module({
  imports: [
    ConfigModule.forFeature(redisConfig),
    // Gets `REDIS_CLIENT` from this module, which is global.
    CacheModule.registerAsync({
      inject: [REDIS_CLIENT],
      useFactory: (redis: RedisClientType) => ({
        stores: createKeyv(redis, { namespace: 'cache' }),
      }),
    }),
  ],
  providers: [
    {
      provide: REDIS_CLIENT,
      inject: [redisConfig.KEY],
      useFactory: async (config: ConfigType<typeof redisConfig>) => {
        const client = createClient(config);

        client.on('error', (error) => logger.error(error));

        return client.connect();
      },
    },
    RedisThrottlerStorage,
    CacheService,
  ],
  exports: [REDIS_CLIENT, RedisThrottlerStorage, CacheService],
})
export class AppCacheModule {}
