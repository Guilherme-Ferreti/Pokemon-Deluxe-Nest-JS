import {
  HttpStatus,
  type INestApplication,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { getDrizzleToken } from '@nestjs/drizzle';
import { Test } from '@nestjs/testing';
import type { Server } from 'node:http';
import { AppModule } from '../../../src/app.module.js';
import type { Database } from '../../../src/database/types.js';

/** Starts the whole app, set up like `src/main.ts`, on the e2e database. */
export async function createApp() {
  const module = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app: INestApplication<Server> = module.createNestApplication({
    logger: ['error', 'warn'],
    routeConflictPolicy: { duplicate: 'error', shadow: 'warn' },
  });

  app.useGlobalPipes(
    new StandardSchemaValidationPipe({
      errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
    }),
  );

  await app.init();

  return { app, db: app.get<Database>(getDrizzleToken()) };
}
