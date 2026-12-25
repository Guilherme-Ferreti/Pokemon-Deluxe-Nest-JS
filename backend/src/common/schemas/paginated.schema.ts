import z from 'zod';

export const paginated = <T extends z.ZodType>(item: T) =>
  z.object({
    currentPage: z.number(),
    lastPage: z.number(),
    perPage: z.number(),
    from: z.number().nullable(),
    to: z.number().nullable(),
    total: z.number(),
    data: z.array(item),
  });
