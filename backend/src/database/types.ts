import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { relations } from './relations.js';

export type Database = NodePgDatabase<typeof relations>;

export type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0];
