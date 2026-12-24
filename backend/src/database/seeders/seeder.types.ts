import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { join } from 'node:path';

export type SeedDatabase = Pick<
  NodePgDatabase,
  'select' | 'insert' | 'update' | 'delete' | 'execute'
>;

export type Seeder = (db: SeedDatabase) => Promise<void>;

export const DATA_DIR = join(import.meta.dirname, 'data');
