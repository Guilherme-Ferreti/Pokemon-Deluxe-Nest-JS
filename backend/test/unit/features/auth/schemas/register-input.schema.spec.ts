import { describe, expect, it } from 'vitest';
import { registerInputSchema } from '../../../../../src/features/auth/schemas/register-input.schema.js';

const valid = {
  name: 'Red_2 the-Champ',
  email: 'red@example.com',
  password: 'password',
  passwordConfirmation: 'password',
  starter: 'bulbasaur',
};

const errorPaths = (data: object) =>
  registerInputSchema
    .safeParse({ ...valid, ...data })
    .error?.issues.map((issue) => issue.path.join('.'));

describe('registerInputSchema', () => {
  it('accepts valid data, trimming the name and email', () => {
    expect(
      registerInputSchema.parse({
        ...valid,
        name: ` ${valid.name} `,
        email: ` ${valid.email} `,
      }),
    ).toEqual(valid);
  });

  it.each(['Al', 'a'.repeat(21), 'Ash!', "O'Brien", 'Sátoshi'])(
    'rejects the name %s',
    (name) => {
      expect(errorPaths({ name })).toEqual(['name']);
    },
  );

  it('rejects an invalid email', () => {
    expect(errorPaths({ email: 'red' })).toEqual(['email']);
  });

  it('rejects a short password', () => {
    expect(
      errorPaths({ password: 'short', passwordConfirmation: 'short' }),
    ).toEqual(['password']);
  });

  it('rejects passwords that do not match', () => {
    expect(errorPaths({ passwordConfirmation: 'different' })).toEqual([
      'password',
    ]);
  });

  it.each([undefined, 'pikachu'])('rejects the starter %s', (starter) => {
    expect(errorPaths({ starter })).toEqual(['starter']);
  });
});
