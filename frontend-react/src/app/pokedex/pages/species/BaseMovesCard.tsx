import { AppInfoCard } from '@/shared/components/content/AppInfoCard';
import { MoveTableRow } from '@/shared/components/game/MoveTableRow';
import { AppTableHeadSortable } from '@/shared/components/list/AppTableHeadSortable';
import {
  Table,
  TableBody,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import { useSortable } from '@/shared/hooks/useSortable';
import { cn } from '@/shared/lib/utils';
import type { Move } from '@/shared/types/move';
import type { SpeciesDetails } from '../../types/species';

type BaseMovesCardProps = {
  species: SpeciesDetails;
};

const columns: {
  name: Extract<keyof Move, string>;
  title: string;
  isText?: boolean;
}[] = [
  { name: 'name', title: 'Move', isText: true },
  { name: 'type', title: 'Type', isText: true },
  { name: 'power', title: 'Power' },
  { name: 'accuracy', title: 'Accuracy' },
  { name: 'ailment', title: 'Ailment', isText: true },
  { name: 'ailmentChance', title: 'Ailment chance' },
  { name: 'flinchChance', title: 'Flinch chance' },
];

export function BaseMovesCard({ species }: BaseMovesCardProps) {
  const moves = useSortable(species.baseMoves, 'name');

  return (
    <AppInfoCard
      title="Base Moves"
      data-test="base-moves-card"
      description={`The moves ${species.name} knows when caught`}
    >
      <Table className="table-content-centered table-empty-cell-placeholder">
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <AppTableHeadSortable
                className={cn(column.name === 'name' && 'w-55')}
                key={column.name}
                title={column.title}
                column={column.name}
                isText={column.isText}
                current={moves.current}
                onSort={moves.toggle}
              />
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {moves.sortedItems.map((move, index) => (
            <MoveTableRow
              key={move.id}
              move={move}
              testId={`base-moves-card__row-${index + 1}`}
            />
          ))}
        </TableBody>
      </Table>
    </AppInfoCard>
  );
}
