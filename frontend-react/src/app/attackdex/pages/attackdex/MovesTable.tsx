import type { ComponentProps } from 'react';
import { MoveTableRow } from '@/shared/components/game/MoveTableRow';
import { AppTableHeadSortable } from '@/shared/components/list/AppTableHeadSortable';
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import { toQuery } from '@/shared/lib/query';
import { toggleSort } from '@/shared/lib/sort';
import { cn } from '@/shared/lib/utils';
import type { Move } from '@/shared/types/move';
import { useAttackdexFilters } from '../../hooks/useAttackdexFilters';
import {
  defaultAttackdexSort,
  type AttackdexSort,
} from '../../types/attackdex-filters';
import { useSetQuery } from '@/shared/hooks/useSetQuery';

type MovesTableProps = ComponentProps<typeof Table> & {
  moves: Move[];
  className?: string;
};

export function MovesTable({ moves, className, ...props }: MovesTableProps) {
  const setQuery = useSetQuery();

  const filters = useAttackdexFilters();

  function sort(column: AttackdexSort['sort']) {
    const sorted = toggleSort(filters, column, defaultAttackdexSort);

    void setQuery(toQuery({ ...filters, ...sorted }));
  }

  return (
    <Table
      className={cn(
        'table-content-centered table-empty-cell-placeholder',
        className,
      )}
      data-test="moves-table"
      {...props}
    >
      <TableHeader>
        <TableRow>
          <AppTableHeadSortable
            className="w-55"
            title="Move"
            column="name"
            isText
            current={filters}
            onSort={sort}
          />
          <TableHead>Type</TableHead>
          <AppTableHeadSortable
            title="Power"
            column="power"
            current={filters}
            onSort={sort}
          />
          <AppTableHeadSortable
            title="Accuracy"
            column="accuracy"
            current={filters}
            onSort={sort}
          />
          <TableHead>Ailment</TableHead>
          <AppTableHeadSortable
            title="Ailment chance"
            column="ailmentChance"
            current={filters}
            onSort={sort}
          />
          <AppTableHeadSortable
            title="Flinch chance"
            column="flinchChance"
            current={filters}
            onSort={sort}
          />
        </TableRow>
      </TableHeader>
      <TableBody>
        {moves.map((move, index) => (
          <MoveTableRow
            key={move.id}
            move={move}
            testId={`moves-table__row-${index + 1}`}
          />
        ))}
      </TableBody>
    </Table>
  );
}
