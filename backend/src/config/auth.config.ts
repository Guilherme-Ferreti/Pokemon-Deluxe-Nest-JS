import { AuthenticationModuleForRootOptions } from '@nestjs/authentication';
import { registerAs } from '@nestjs/config';

export default registerAs(
  'auth',
  () =>
    ({
      session: {
        absoluteTtl: '14d',
        idleTtl: '3d',
      },
    }) satisfies AuthenticationModuleForRootOptions,
);
