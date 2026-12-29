import { MoveNameLabel } from '@/shared/components/game/MoveNameLabel';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import { cn } from '@/shared/lib/utils';
import type { KnownMove } from '../../types/pokemon-details';
import { PokemonMoveMeta } from './PokemonMoveMeta';

type PokemonKnownMoveTileProps = {
  move: KnownMove;
  onDragStart: () => void;
  onDragEnd: () => void;
};

export function PokemonKnownMoveTile({
  move,
  onDragStart,
  onDragEnd,
}: PokemonKnownMoveTileProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <li
          className={cn(
            'flex min-w-0 flex-col gap-1 rounded-lg border border-dashed p-2',
            move.slot === null
              ? 'cursor-grab'
              : 'cursor-not-allowed opacity-50',
          )}
          draggable={move.slot === null}
          tabIndex={move.slot === null ? undefined : 0}
          data-test={`pokemon-known-move-${move.id}-tile`}
          onDragStart={() => onDragStart()}
          onDragEnd={() => onDragEnd()}
        >
          <MoveNameLabel
            className="truncate text-sm font-medium"
            name={move.name}
            isZMove={move.isZMove}
            isDynamaxMove={move.isDynamaxMove}
          />
          <PokemonMoveMeta move={move} />
          {move.slot !== null && (
            <span className="sr-only">Already in slot {move.slot}</span>
          )}
        </li>
      </TooltipTrigger>
      {move.slot !== null && (
        <TooltipContent>Already in slot {move.slot}</TooltipContent>
      )}
    </Tooltip>
  );
}
