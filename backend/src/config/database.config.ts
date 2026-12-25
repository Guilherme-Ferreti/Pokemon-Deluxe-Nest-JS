import { Logger } from '@nestjs/common';
import { registerAs } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import type { Logger as DrizzleLogger } from 'drizzle-orm/logger';
import type { DrizzleModuleFactoryOptions } from '@nestjs/drizzle';
import { relations } from '../database/relations.js';

const logger = new Logger('Drizzle');

const queryLogger: DrizzleLogger = {
  logQuery: (query, params) =>
    logger.debug(`${query} -- params: ${JSON.stringify(params)}`),
};

export default registerAs(
  'database',
  () =>
    ({
      drizzle: drizzle,
      connection: {
        host: process.env.POSTGRES_HOST!,
        port: +process.env.POSTGRES_PORT!,
        user: process.env.POSTGRES_USER!,
        password: process.env.POSTGRES_PASSWORD!,
        database: process.env.POSTGRES_DB!,
        ssl: process.env.POSTGRES_SSL! === 'true',
      },
      relations: relations,
      logger: process.env.NODE_ENV !== 'production' && queryLogger,
    }) satisfies DrizzleModuleFactoryOptions<any, typeof drizzle>,
);
