import { Injectable, type PipeTransform } from '@nestjs/common';
import type z from 'zod';
import { schemaValidationPipe } from '../../../common/pipes/schema-validation.pipe.js';
import { settleValidations } from '../../../common/utils/settle-validations.js';
import {
  registerFieldsSchema,
  registerInputSchema,
  partialRegisterInputSchema,
} from '../schemas/inputs/register-input.schema.js';
import { RegistrationValidationService } from '../services/registration-validation.service.js';

const { username: usernameSchema, email: emailSchema } =
  registerFieldsSchema.shape;

@Injectable()
export class RegisterInputPipe implements PipeTransform {
  protected readonly schema: z.ZodType = registerInputSchema;

  constructor(
    private readonly validationService: RegistrationValidationService,
  ) {}

  async transform(body: unknown) {
    const { username, email } = (body ?? {}) as Record<string, unknown>;

    const [input] = await settleValidations([
      schemaValidationPipe.transform(body, {
        type: 'body',
        schema: this.schema,
      }),
      this.validationService.ensureIsAvailable({
        username: usernameSchema.safeParse(username).data,
        email: emailSchema.safeParse(email).data,
      }),
    ]);

    return input;
  }
}

@Injectable()
export class PartialRegisterInputPipe extends RegisterInputPipe {
  protected override readonly schema = partialRegisterInputSchema;
}
