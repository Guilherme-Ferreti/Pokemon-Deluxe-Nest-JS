import z from 'zod';
import gameConfig from '../../../../config/game.config.js';

const { starters } = gameConfig().registration;

const passwordSchema =
  process.env.NODE_ENV === 'production'
    ? z
        .string()
        .min(12)
        .regex(/\p{Ll}/u, 'Use at least one lowercase letter.')
        .regex(/\p{Lu}/u, 'Use at least one uppercase letter.')
        .regex(/\p{N}/u, 'Use at least one number.')
        .regex(/[\p{Z}\p{S}\p{P}]/u, 'Use at least one symbol.')
    : z.string().min(8);

export const registerFieldsSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3)
    .max(20)
    .regex(
      /^[A-Za-z0-9]+(_[A-Za-z0-9]+)*$/,
      'Use only letters and numbers, with single underscores between them.',
    ),
  email: z.string().trim().max(255).pipe(z.email()),
  password: passwordSchema,
  passwordConfirmation: z.string(),
  starter: z.enum(starters),
});

const passwordsMatch = (data: {
  password?: string;
  passwordConfirmation?: string;
}) =>
  data.password === undefined ||
  data.passwordConfirmation === undefined ||
  data.password === data.passwordConfirmation;

const passwordsSchema = registerFieldsSchema
  .pick({ password: true, passwordConfirmation: true })
  .partial();

const passwordsMatchOptions = {
  path: ['password'],
  message: 'The passwords do not match.',
  when: ({ value }: { value: unknown }) =>
    passwordsSchema.safeParse(value).success,
};

export const registerInputSchema = registerFieldsSchema.refine(
  passwordsMatch,
  passwordsMatchOptions,
);

export const partialRegisterInputSchema = registerFieldsSchema
  .partial()
  .refine(passwordsMatch, passwordsMatchOptions);

export type RegisterInput = z.infer<typeof registerInputSchema>;
