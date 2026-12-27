import z from 'zod';

export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  FRONTEND_URL: z
    .url({ protocol: /^https?$/, abort: true })
    .refine(
      (url) => URL.canParse(url) && new URL(url).origin === url,
      'Use only the origin, with no path or trailing slash.',
    ),
  POSTGRES_HOST: z.string().nonempty(),
  POSTGRES_USER: z.string().nonempty(),
  POSTGRES_PASSWORD: z.string().nonempty(),
  POSTGRES_DB: z.string().nonempty(),
  POSTGRES_PORT: z.coerce.number(),
  POSTGRES_SSL: z.stringbool(),
  REDIS_URL: z.url({ protocol: /^rediss?$/ }),
});
