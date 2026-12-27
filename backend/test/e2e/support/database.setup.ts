import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import pg from 'pg';
import type { TestProject } from 'vitest/node';

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '::1', '[::1]'];

/** Creates an empty database for the e2e run and drops it at the end. */
export default async function setup(project: TestProject) {
  const env = { ...process.env, ...project.config.env };
  const database = env.POSTGRES_DB ?? '';

  if (!database.endsWith('-e2e') || !LOCAL_HOSTS.includes(env.POSTGRES_HOST!)) {
    throw new Error(
      `Refusing to run: "${database}" on "${env.POSTGRES_HOST}" is not a local e2e database.`,
    );
  }

  const redis = new URL(env.REDIS_URL!);

  if (redis.pathname !== '/1' || !LOCAL_HOSTS.includes(redis.hostname)) {
    throw new Error(
      `Refusing to run: database "${redis.pathname}" on "${redis.hostname}" is not a local e2e Redis.`,
    );
  }

  const execute = async (...statements: string[]) => {
    const client = new pg.Client({
      host: env.POSTGRES_HOST,
      port: Number(env.POSTGRES_PORT),
      user: env.POSTGRES_USER,
      password: env.POSTGRES_PASSWORD,
      database: 'postgres',
      ssl: env.POSTGRES_SSL === 'true',
    });

    await client.connect();

    try {
      for (const statement of statements) {
        await client.query(statement);
      }
    } finally {
      await client.end();
    }
  };

  const name = pg.escapeIdentifier(database);
  const drop = `DROP DATABASE IF EXISTS ${name} WITH (FORCE)`;

  await execute(drop, `CREATE DATABASE ${name}`);

  // Builds the tables from the schema files, so no migrations are needed.
  await promisify(execFile)(
    process.execPath,
    ['node_modules/drizzle-kit/bin.js', 'push'],
    { env },
  );

  return () => execute(drop);
}
