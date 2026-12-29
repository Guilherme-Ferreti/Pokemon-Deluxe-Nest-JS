import {
  IconArrowsSort,
  IconSortAscending,
  IconSortAscendingLetters,
  IconSortDescending,
  IconSortDescendingLetters,
} from '@tabler/icons-react';
import { TableHead } from '@/shared/components/ui/table';
import type { Sort } from '@/shared/lib/sort';
import { cn } from '@/shared/lib/utils';

type AppTableHeadSortableProps<Column extends string> = {
  title: string;
  column: Column;
  current: Sort<Column>;
  isText?: boolean;
  onSort: (column: Column) => void;
  className?: string;
};

export function AppTableHeadSortable<Column extends string>({
  title,
  column,
  current,
  isText,
  onSort,
  className,
}: AppTableHeadSortableProps<Column>) {
  function getVisibleIcon() {
    if (current.sort !== column) return <IconArrowsSort />;

    if (current.dir === 'asc') {
      return isText ? <IconSortAscendingLetters /> : <IconSortAscending />;
    }

    return isText ? <IconSortDescendingLetters /> : <IconSortDescending />;
  }

  function getAriaSort() {
    if (current.sort !== column) return 'none';

    return current.dir === 'asc' ? 'ascending' : 'descending';
  }

  const ariaSort = getAriaSort();

  return (
    <TableHead
      className={cn('px-0', className)}
      aria-sort={ariaSort}
      data-test={`header-${column}`}
    >
      <button
        className="inline-flex size-full shrink-0 items-center gap-2 px-2 -outline-offset-1 [&_svg]:size-4"
        type="button"
        aria-label={`Sort by ${title.toLowerCase()}`}
        onClick={() => onSort(column)}
      >
        <span>{title}</span>
        {getVisibleIcon()}
      </button>
    </TableHead>
  );
}
