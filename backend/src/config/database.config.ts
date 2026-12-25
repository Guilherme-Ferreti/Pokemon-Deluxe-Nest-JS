import { registerAs } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import type { DrizzleModuleFactoryOptions } from '@nestjs/drizzle';
import { relations } from '../database/relations.js';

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
    }) satisfies DrizzleModuleFactoryOptions<any, typeof drizzle>,
);
