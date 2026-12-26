import type { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface.js';
import { registerAs } from '@nestjs/config';

export default registerAs(
  'cors',
  () =>
    ({
      origin: process.env.FRONTEND_URL!,
      credentials: true, // Lets the browser send and store the session cookie.
    }) satisfies CorsOptions,
);
