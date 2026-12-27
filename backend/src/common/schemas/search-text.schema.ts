import z from 'zod';

/** Parses a search typed by the user, escaped to be used in a LIKE pattern. */
export const searchText = z
  .string()
  .trim()
  .max(50)
  .transform((value) => value.replace(/[\\%_]/g, '\\$&'));
