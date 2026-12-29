import { HttpStatus, type INestApplication } from '@nestjs/common';
import type { SessionRecord, SessionStore } from '@nestjs/authentication';
import { authenticationStoreContract } from '@nestjs/authentication/testing';
import type { Server } from 'node:http';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { sessions } from '../../../../src/database/schemas/sessions.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { DrizzleSessionStore } from '../../../../src/features/auth/session/drizzle-session.store.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';

const PREFIX = 'user-';

/**
 * The contract's user ids look like `user-<uuid>` and belong to nobody, while
 * `sessions.user_id` is a uuid that references `users`.
 */
function withContractUsers(store: SessionStore, db: Database): SessionStore {
  const toDb = (userId: string) => userId.slice(PREFIX.length);
  const fromDb = (record: SessionRecord) => ({
    ...record,
    userId: PREFIX + record.userId,
  });

  return {
    async getSession(id) {
      const record = await store.getSession(id);

      return record && fromDb(record);
    },
    async createSession(record) {
      const id = toDb(record.userId);

      await db
        .insert(users)
        .values({
          id,
          username: id.slice(-20),
          email: `${id}@example.com`,
          password: 'not-a-real-hash',
        })
        .onConflictDoNothing();
      await store.createSession({ ...record, userId: id });
    },
    touchSession: (id, lastActiveAt) => store.touchSession(id, lastActiveAt),
    deleteSession: (id) => store.deleteSession(id),
    listUserSessions: async (userId) =>
      (await store.listUserSessions(toDb(userId))).map(fromDb),
    deleteUserSessions: (userId) => store.deleteUserSessions(toDb(userId)),
  };
}

describe('DrizzleSessionStore (e2e)', () => {
  let app: INestApplication<Server>;
  let db: Database;

  beforeAll(async () => {
    ({ app, db } = await createApp());
  });

  afterEach(async () => {
    await db.delete(users);
  });

  afterAll(async () => {
    await app.close();
  });

  const contract = authenticationStoreContract(
    () => ({ sessions: withContractUsers(app.get(DrizzleSessionStore), db) }),
    { contracts: ['sessions'], concurrent: true },
  );

  it.each(contract)('$name', (contractCase) => contractCase.run());

  it('keeps a user signed in across a restart', async () => {
    const { cookie } = await signInAsNewUser(app, db);
    const restarted = await createApp();

    try {
      await request(restarted.app.getHttpServer())
        .get('/pokedex/species')
        .set('Cookie', cookie)
        .expect(HttpStatus.OK);
    } finally {
      await restarted.app.close();
    }
  });

  it("deletes a user's sessions with the user", async () => {
    await signInAsNewUser(app, db);
    expect(await db.$count(sessions)).toBe(1);

    await db.delete(users);

    expect(await db.$count(sessions)).toBe(0);
  });
});
