import { Injectable } from '@nestjs/common';
import {
  AuthenticationStorage,
  type SessionRecord,
  type SessionStore,
} from '@nestjs/authentication';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, lt, lte } from 'drizzle-orm';
import {
  sessions,
  type Session,
} from '../../../database/schemas/sessions.schema.js';
import type { Database } from '../../../database/types.js';

@Injectable()
export class DrizzleSessionStore implements SessionStore {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ sessions: this });
  }

  async getSession(id: string) {
    const [session] = await this.db
      .select()
      .from(sessions)
      .where(eq(sessions.id, id));

    return session && toRecord(session);
  }

  async createSession(record: SessionRecord) {
    await this.db
      .delete(sessions)
      .where(lte(sessions.expiresAt, record.lastActiveAt));

    await this.db.insert(sessions).values({
      id: record.id,
      userId: record.userId,
      createdAt: record.createdAt,
      expiresAt: record.expiresAt,
      lastActiveAt: record.lastActiveAt,
      mfa: record.mfa,
      metadata: record.metadata,
    });
  }

  async touchSession(id: string, lastActiveAt: Date) {
    await this.db
      .update(sessions)
      .set({ lastActiveAt })
      .where(and(eq(sessions.id, id), lt(sessions.lastActiveAt, lastActiveAt)));
  }

  async deleteSession(id: string) {
    const deleted = await this.db
      .delete(sessions)
      .where(eq(sessions.id, id))
      .returning({ id: sessions.id });

    return deleted.length > 0;
  }

  async listUserSessions(userId: string) {
    const rows = await this.db
      .select()
      .from(sessions)
      .where(eq(sessions.userId, userId));

    return rows.map(toRecord);
  }

  async deleteUserSessions(userId: string) {
    await this.db.delete(sessions).where(eq(sessions.userId, userId));
  }
}

/** The library expects missing optional fields to be absent, not `null`. */
function toRecord({ mfa, metadata, ...session }: Session): SessionRecord {
  return {
    ...session,
    ...(mfa && { mfa }),
    ...(metadata && { metadata }),
  };
}
