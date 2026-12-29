import { useState } from 'react';
import { sortBy, toggleSort, type Sort } from '@/shared/lib/sort';

export function useSortable<T extends object>(
  items: T[],
  defaultColumn: Extract<keyof T, string>,
) {
  type Column = Extract<keyof T, string>;

  const defaultSort: Sort<Column> = { sort: defaultColumn, dir: 'asc' };
  const [current, setCurrent] = useState(defaultSort);

  return {
    sortedItems: sortBy(items, current),
    current,
    toggle: (column: Column) =>
      setCurrent(toggleSort(current, column, defaultSort)),
  };
}
