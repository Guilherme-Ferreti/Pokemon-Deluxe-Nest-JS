import type { SortDirection } from '@/shared/lib/labels';

export type Sort<Column extends string> = {
  sort: Column;
  dir: SortDirection;
};

/** Cycles a column through ascending, descending and back to the default. */
export function toggleSort<Column extends string>(
  current: Sort<Column>,
  column: Column,
  defaultSort: Sort<Column>,
): Sort<Column> {
  if (current.sort !== column) return { sort: column, dir: 'asc' };
  if (current.dir === 'asc') return { sort: column, dir: 'desc' };

  return defaultSort;
}

/** Empty values come first when ascending. */
export function sortBy<T extends object>(
  items: T[],
  { sort, dir }: Sort<Extract<keyof T, string>>,
): T[] {
  const compare = (a: T, b: T) => {
    const [left, right] = [a[sort], b[sort]];

    if (left === right) return 0;
    if (left == null) return -1;
    if (right == null) return 1;

    return left < right ? -1 : 1;
  };

  return [...items].sort((a, b) =>
    dir === 'asc' ? compare(a, b) : -compare(a, b),
  );
}
