import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/database/schemas',
  out: './src/database/migrations',
  dbCredentials: {
    database: process.env.POSTGRES_DB!,
    host: process.env.POSTGRES_HOST!,
    port: +process.env.POSTGRES_PORT!,
    user: process.env.POSTGRES_USER!,
    password: process.env.POSTGRES_PASSWORD!,
    ssl: process.env.POSTGRES_SSL === 'true',
  },
});
