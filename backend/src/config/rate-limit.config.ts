import { registerAs } from '@nestjs/config';
import { minutes, type ThrottlerModuleOptions } from '@nestjs/throttler';
import { usesStrictRateLimit } from '../common/decorators/strict-rate-limit.decorator.js';

export default registerAs(
  'rate-limit',
  () =>
    ({
      throttlers: [
        {
          name: 'strict',
          ttl: minutes(1),
          limit: 30,
          skipIf: (context) => !usesStrictRateLimit(context),
        },
        {
          name: 'default',
          ttl: minutes(1),
          limit: 100,
        },
      ],
      errorMessage: 'Too many requests. Try again later.',
    }) satisfies ThrottlerModuleOptions,
);
