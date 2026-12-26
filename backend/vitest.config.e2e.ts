import { existsSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    globalSetup: './test/e2e/support/database.setup.ts',
    // The test files share one database, so they can't run at the same time.
    fileParallelism: false,
    env: {
      FRONTEND_URL: 'http://localhost:5173',
      POSTGRES_DB: `${process.env.POSTGRES_DB}-e2e`,
    },
  },
});
