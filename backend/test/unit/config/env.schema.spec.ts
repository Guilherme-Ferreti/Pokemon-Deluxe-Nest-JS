import { describe, expect, it } from 'vitest';
import { envSchema } from '../../../src/config/env.schema.js';

const valid = {
  NODE_ENV: 'test',
  FRONTEND_URL: 'http://localhost:5173',
  POSTGRES_HOST: 'localhost',
  POSTGRES_USER: 'user',
  POSTGRES_PASSWORD: 'secret',
  POSTGRES_DB: 'pokemon',
  POSTGRES_PORT: '5432',
  POSTGRES_SSL: 'false',
  REDIS_URL: 'redis://localhost:6379',
};

describe('envSchema', () => {
  it('converts the port and the SSL flag', () => {
    expect(envSchema.parse(valid)).toEqual({
      ...valid,
      POSTGRES_PORT: 5432,
      POSTGRES_SSL: false,
    });
  });

  it('defaults NODE_ENV to development', () => {
    expect(envSchema.parse({ ...valid, NODE_ENV: undefined }).NODE_ENV).toBe(
      'development',
    );
  });

  it.each([
    ['NODE_ENV', 'staging'],
    ['FRONTEND_URL', undefined],
    ['FRONTEND_URL', 'localhost:5173'],
    ['FRONTEND_URL', 'https://pokemon-deluxe.com/'],
    ['POSTGRES_HOST', ''],
    ['POSTGRES_USER', ''],
    ['POSTGRES_PASSWORD', ''],
    ['POSTGRES_DB', undefined],
    ['POSTGRES_PORT', 'abc'],
    ['POSTGRES_SSL', 'maybe'],
    ['REDIS_URL', undefined],
    ['REDIS_URL', 'http://localhost:6379'],
  ])('rejects %s set to "%s"', (key, value) => {
    const { error } = envSchema.safeParse({ ...valid, [key]: value });

    expect(error?.issues.map((issue) => issue.path)).toEqual([[key]]);
  });
});
