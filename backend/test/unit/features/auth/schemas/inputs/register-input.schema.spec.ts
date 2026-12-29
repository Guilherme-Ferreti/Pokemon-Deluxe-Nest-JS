import { describe, expect, it } from 'vitest';
import {
  registerInputSchema,
  partialRegisterInputSchema,
} from '../../../../../../src/features/auth/schemas/inputs/register-input.schema.js';

const valid = {
  username: 'Red_2_the_Champ',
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
  it('accepts valid data, trimming the username and email', () => {
    expect(
      registerInputSchema.parse({
        ...valid,
        username: ` ${valid.username} `,
        email: ` ${valid.email} `,
      }),
    ).toEqual(valid);
  });

  it.each([
    'Al',
    'a'.repeat(21),
    'Ash!',
    'Sátoshi',
    'Ash Ketchum',
    'Ash-Ketchum',
    '_Ash',
    'Ash_',
    'Ash__Ketchum',
  ])('rejects the username %s', (username) => {
    expect(errorPaths({ username })).toEqual(['username']);
  });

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

  it('reports passwords that do not match along with other errors', () => {
    expect(
      errorPaths({ username: 'Al', passwordConfirmation: 'different' }),
    ).toEqual(['username', 'password']);
  });

  it.each([undefined, 'pikachu'])('rejects the starter %s', (starter) => {
    expect(errorPaths({ starter })).toEqual(['starter']);
  });
});

describe('partialRegisterInputSchema', () => {
  const errorPaths = (data: object) =>
    partialRegisterInputSchema
      .safeParse(data)
      .error?.issues.map((issue) => issue.path.join('.'));

  it.each([
    {},
    { username: valid.username },
    { password: valid.password },
    { passwordConfirmation: 'different' },
  ])('ignores the fields missing from %o', (data) => {
    expect(errorPaths(data)).toBeUndefined();
  });

  it('applies the registration rules to the fields sent', () => {
    expect(errorPaths({ username: 'Al', email: 'red' })).toEqual([
      'username',
      'email',
    ]);
  });

  it('compares the passwords when both are sent', () => {
    expect(
      errorPaths({ password: 'password', passwordConfirmation: 'different' }),
    ).toEqual(['password']);
  });
});
