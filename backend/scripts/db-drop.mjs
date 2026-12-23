import pg from 'pg';

const { env } = process;
const localHosts = ['localhost', '127.0.0.1', '::1'];

if (env.NODE_ENV !== 'development') {
  console.error(
    `Refusing to run: NODE_ENV is "${env.NODE_ENV ?? 'unset'}", not "development".`,
  );

  process.exit(1);
}

if (!localHosts.includes(env.POSTGRES_HOST)) {
  console.error(
    `Refusing to run: "${env.POSTGRES_HOST}" is not a local database.`,
  );

  process.exit(1);
}

const client = new pg.Client({
  host: env.POSTGRES_HOST,
  port: Number(env.POSTGRES_PORT),
  user: env.POSTGRES_USER,
  password: env.POSTGRES_PASSWORD,
  database: env.POSTGRES_DB,
  ssl: env.POSTGRES_SSL === 'true',
});

await client.connect();

try {
  await client.query(`
    DROP SCHEMA IF EXISTS public CASCADE;
    DROP SCHEMA IF EXISTS drizzle CASCADE;
    CREATE SCHEMA public;
  `);

  console.log(`Dropped all tables in "${env.POSTGRES_DB}".`);
} finally {
  await client.end();
}
