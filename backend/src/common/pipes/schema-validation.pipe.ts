import { HttpStatus, StandardSchemaValidationPipe } from '@nestjs/common';
import { FieldValidationException } from '../exceptions/field-validation.exception.js';
import '../validation/zod-messages.js';

export const schemaValidationPipe = new StandardSchemaValidationPipe({
  errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
  exceptionFactory: (issues) => {
    const errors: Record<string, string[]> = {};

    for (const issue of issues) {
      const path =
        issue.path
          ?.map((value) => (typeof value === 'object' ? value.key : value))
          .join('.') || '_root';

      errors[path] = [...(errors[path] ?? []), issue.message];
    }

    return new FieldValidationException(errors);
  },
});
