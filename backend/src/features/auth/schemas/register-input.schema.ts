import z from 'zod';
import gameConfig from '../../../config/game.config.js';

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

export const registerInputSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3)
      .max(20)
      .regex(
        /^[A-Za-z0-9 _-]+$/,
        'Use only letters, numbers, spaces, - and _.',
      ),
    email: z.string().trim().max(255).pipe(z.email()),
    password: passwordSchema,
    passwordConfirmation: z.string(),
    starter: z.enum(starters, {
      error: ({ input }) =>
        input === undefined || input === null || input === ''
          ? 'Choose a starter to continue.'
          : 'Choose one of the starters shown.',
    }),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    path: ['password'],
    message: 'The passwords do not match.',
  });

export type RegisterInput = z.infer<typeof registerInputSchema>;
