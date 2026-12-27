import z from 'zod';

export const loginInputSchema = z.object({
  email: z.string().trim().max(255).pipe(z.email()),
  password: z.string().nonempty(),
  remember: z.boolean().default(false),
});

export type LoginInput = z.infer<typeof loginInputSchema>;
