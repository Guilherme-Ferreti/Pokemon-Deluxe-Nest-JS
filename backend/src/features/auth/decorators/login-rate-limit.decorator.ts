import { applyDecorators } from '@nestjs/common';
import { normalizeIp, Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { StrictRateLimit } from '../../../common/decorators/strict-rate-limit.decorator.js';

/** Allows 5 attempts per minute for each e-mail and IP address. */
export const LoginRateLimit = () =>
  applyDecorators(
    StrictRateLimit(),
    Throttle({
      strict: {
        limit: 5,
        getTracker: (req) => emailAndIp(req as Request),
      },
    }),
  );

function emailAndIp({ body, ip }: Request) {
  const email = (body as { email?: unknown } | undefined)?.email;
  const account = typeof email === 'string' ? email.trim().toLowerCase() : '';

  return `${account}|${normalizeIp(ip ?? '')}`;
}
