import { MoveNameLabel } from '@/shared/components/game/MoveNameLabel';
import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import { TableCell, TableRow } from '@/shared/components/ui/table';
import { ailmentLabels } from '@/shared/lib/labels';
import type { Move } from '@/shared/types/move';

type MoveTableRowProps = {
  move: Move;
  testId: string;
};

export function MoveTableRow({ move, testId }: MoveTableRowProps) {
  return (
    <TableRow>
      <TableCell data-test={`${testId}-name`}>
        <MoveNameLabel
          name={move.name}
          isZMove={move.isZMove}
          isDynamaxMove={move.isDynamaxMove}
        />
      </TableCell>
      <TableCell data-test={`${testId}-type`}>
        <PokemonTypeBadges types={[move.type]} />
      </TableCell>
      <TableCell data-test={`${testId}-power`}>{move.power}</TableCell>
      <TableCell data-test={`${testId}-accuracy`}>{move.accuracy}%</TableCell>
      <TableCell data-test={`${testId}-ailment`}>
        {move.ailment ? ailmentLabels[move.ailment] : ''}
      </TableCell>
      <TableCell data-test={`${testId}-ailment-chance`}>
        {move.ailmentChance ? `${move.ailmentChance}%` : ''}
      </TableCell>
      <TableCell data-test={`${testId}-flinch-chance`}>
        {move.flinchChance ? `${move.flinchChance}%` : ''}
      </TableCell>
    </TableRow>
  );
}
