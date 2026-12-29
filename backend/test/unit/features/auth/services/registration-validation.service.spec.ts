import { describe, expect, it, vi } from 'vitest';
import type { Database } from '../../../../../src/database/types.js';
import { RegistrationValidationService } from '../../../../../src/features/auth/services/registration-validation.service.js';

const input = { username: 'Ash', email: 'ash@example.com' };

describe('RegistrationValidationService.ensureIsAvailable', () => {
  const $count = vi.fn();
  const service = new RegistrationValidationService({
    $count,
  } as unknown as Database);

  it('accepts a free username and e-mail', async () => {
    $count.mockResolvedValue(0);

    await expect(service.ensureIsAvailable(input)).resolves.toBeUndefined();
  });

  it('reports a taken username and e-mail together', async () => {
    $count.mockResolvedValue(1);

    await expect(service.ensureIsAvailable(input)).rejects.toMatchObject({
      errors: {
        username: ['The given username has already been taken.'],
        email: ['The given e-mail address has already been taken.'],
      },
    });
  });

  it('does not hide an unexpected error behind a validation error', async () => {
    const failure = new Error('Connection lost');
    $count.mockResolvedValueOnce(1).mockRejectedValueOnce(failure);

    await expect(service.ensureIsAvailable(input)).rejects.toBe(failure);
  });
});
