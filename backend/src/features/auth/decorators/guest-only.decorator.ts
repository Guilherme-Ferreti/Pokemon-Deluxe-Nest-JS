import { applyDecorators, UseGuards } from '@nestjs/common';
import { Authenticate } from '@nestjs/authentication';
import { GuestGuard } from '../guards/guest.guard.js';

/** Refuses signed-in users. Replaces `@Public()`, which never looks up the user. */
export const GuestOnly = () =>
  applyDecorators(Authenticate({ optional: true }), UseGuards(GuestGuard));
