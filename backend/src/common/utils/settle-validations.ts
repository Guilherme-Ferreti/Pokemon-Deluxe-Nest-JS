import { FieldValidationException } from '../exceptions/field-validation.exception.js';

export async function settleValidations<T extends unknown[]>(
  validations: [...T],
) {
  const results = await Promise.allSettled(validations);
  const errors: Record<string, string[]> = {};
  const values: unknown[] = [];

  for (const result of results) {
    if (result.status === 'fulfilled') {
      values.push(result.value);
      continue;
    }

    if (!(result.reason instanceof FieldValidationException)) {
      throw result.reason;
    }

    Object.assign(errors, result.reason.errors);
  }

  if (Object.keys(errors).length > 0) {
    throw new FieldValidationException(errors);
  }

  return values as { [K in keyof T]: Awaited<T[K]> };
}
