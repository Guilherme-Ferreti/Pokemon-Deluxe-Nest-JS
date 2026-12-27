import { type ExecutionContext, SetMetadata } from '@nestjs/common';

const STRICT_RATE_LIMIT = 'strict-rate-limit';

export const StrictRateLimit = () => SetMetadata(STRICT_RATE_LIMIT, true);

export const usesStrictRateLimit = (context: ExecutionContext) =>
  Reflect.getMetadata(STRICT_RATE_LIMIT, context.getHandler()) === true;
