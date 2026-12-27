import { getDrizzleToken } from '@nestjs/drizzle';
import { Test } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Server } from 'node:http';
import type { RedisClientType } from '@keyv/redis';
import { AppModule } from '../../../src/app.module.js';
import { configureApp } from '../../../src/configure-app.js';
import { REDIS_CLIENT } from '../../../src/cache/redis.constants.js';
import type { Database } from '../../../src/database/types.js';

/** Starts the whole app, set up like `src/main.ts`, on the e2e database and Redis. */
export async function startApp() {
  const module = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = module.createNestApplication<NestExpressApplication<Server>>({
    logger: ['error', 'warn'],
    routeConflictPolicy: { duplicate: 'error', shadow: 'warn' },
  });

  configureApp(app);

  await app.init();

  return app;
}

/** Starts the app with an empty Redis, so that no cache or rate limit is left from other files. */
export async function createApp() {
  const app = await startApp();
  const redis = app.get<RedisClientType>(REDIS_CLIENT, { strict: false });
  await redis.flushDb();

  return { app, db: app.get<Database>(getDrizzleToken()), redis };
}
