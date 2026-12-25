import z from 'zod';

/** Parses a comma-separated query value (`a,b,c`) into an array of `item`. */
export const csvArray = <T extends z.ZodType<unknown, string>>(
  item: T,
  { max }: { max?: number } = {},
) => {
  const items = z.array(item);

  return z
    .string()
    .transform((value) =>
      value
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean),
    )
    .pipe(max === undefined ? items : items.max(max));
};
