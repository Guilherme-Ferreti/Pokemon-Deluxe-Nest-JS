import { getDrizzleToken } from '@nestjs/drizzle';
import { Test } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Server } from 'node:http';
import { AppModule } from '../../../src/app.module.js';
import { configureApp } from '../../../src/configure-app.js';
import type { Database } from '../../../src/database/types.js';

/** Starts the whole app, set up like `src/main.ts`, on the e2e database. */
export async function createApp() {
  const module = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = module.createNestApplication<NestExpressApplication<Server>>({
    logger: ['error', 'warn'],
    routeConflictPolicy: { duplicate: 'error', shadow: 'warn' },
  });

  configureApp(app);

  await app.init();

  return { app, db: app.get<Database>(getDrizzleToken()) };
}
