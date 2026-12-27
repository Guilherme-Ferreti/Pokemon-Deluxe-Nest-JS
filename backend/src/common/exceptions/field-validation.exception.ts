import { HttpStatus, UnprocessableEntityException } from '@nestjs/common';

export class FieldValidationException extends UnprocessableEntityException {
  constructor(readonly errors: Record<string, string[]>) {
    super({
      message: errors,
      error: 'Unprocessable Entity',
      statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
    });
  }

  static field(field: string, message: string) {
    return new FieldValidationException({ [field]: [message] });
  }
}
