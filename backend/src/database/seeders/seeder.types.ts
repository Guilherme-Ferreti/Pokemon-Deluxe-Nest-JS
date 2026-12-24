import type { NodePgDatabase } from 'drizzle-orm/node-postgres';

export type SeedDatabase = Pick<
  NodePgDatabase,
  'select' | 'insert' | 'update' | 'delete' | 'execute'
>;

export type Seeder = (db: SeedDatabase) => Promise<void>;
