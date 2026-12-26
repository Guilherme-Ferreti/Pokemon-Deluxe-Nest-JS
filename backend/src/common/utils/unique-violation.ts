import { DrizzleQueryError } from 'drizzle-orm';
import pg from 'pg';

const UNIQUE_VIOLATION = '23505';

export function violatedUniqueConstraint(error: unknown) {
  const cause = error instanceof DrizzleQueryError ? error.cause : error;

  return cause instanceof pg.DatabaseError && cause.code === UNIQUE_VIOLATION
    ? cause.constraint
    : undefined;
}
