export function parseText(value: string | null): string {
  return value ?? '';
}

export function parseOption<T extends string>(
  value: string | null,
  labels: Record<T, string>,
  fallback: T,
): T {
  const text = parseText(value);

  return Object.hasOwn(labels, text) ? (text as T) : fallback;
}

export function parseOptions<T extends string>(
  value: string | null,
  labels: Record<T, string>,
): T[] {
  const options = parseText(value)
    .split(',')
    .filter((option) => Object.hasOwn(labels, option));

  return [...new Set(options)] as T[];
}

export function parsePage(value: string | null): number {
  const page = Number(parseText(value));

  return Number.isInteger(page) && page >= 1 && page <= 1000 ? page : 1;
}

export function toQuery(
  values: Record<string, string | string[]>,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(values)
      .map(([name, value]) => [name, String(value)] as const)
      .filter(([, value]) => value !== ''),
  );
}

/** The end of a URL. Lists keep their commas, which are allowed there. */
export function toSearch(query: Record<string, string>): string {
  const search = new URLSearchParams(query).toString().replaceAll('%2C', ',');

  return search && `?${search}`;
}
