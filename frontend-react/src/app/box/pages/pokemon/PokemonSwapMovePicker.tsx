import { MoveNameLabel } from '@/shared/components/game/MoveNameLabel';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { useMoveFilters } from '../../hooks/useMoveFilters';
import type { KnownMove } from '../../types/pokemon-details';
import { PokemonMoveFilters } from './PokemonMoveFilters';
import { PokemonMoveMeta } from './PokemonMoveMeta';

type PokemonSwapMovePickerProps = {
  slotNumber: number;
  knownMoves: KnownMove[];
  onPick: (moveId: string) => void;
};

/** Mounted when the dialog opens, so it starts from scratch each time. */
export function PokemonSwapMovePicker({
  slotNumber,
  knownMoves,
  onPick,
}: PokemonSwapMovePickerProps) {
  const currentMove = knownMoves.find(({ slot }) => slot === slotNumber);

  const candidates = knownMoves.filter(({ slot }) => slot !== slotNumber);

  const filters = useMoveFilters(candidates);

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {currentMove
            ? `Replace ${currentMove.name}`
            : `Fill slot ${slotNumber}`}
        </DialogTitle>
        <DialogDescription>
          Pick a known move for slot {slotNumber}. A move already in another
          slot swaps places.
        </DialogDescription>
      </DialogHeader>
      {candidates.length > 0 && (
        <PokemonMoveFilters
          sort={filters.sort}
          onSortChange={filters.setSort}
          type={filters.type}
          onTypeChange={filters.setType}
          testIdBlock="pokemon-swap-move-dialog"
          typeOptions={filters.typeOptions}
        />
      )}
      <ul
        className="-mx-1 flex min-h-0 flex-1 scrollbar-thin flex-col gap-1 overflow-y-auto px-1 py-1"
        data-test="pokemon-swap-move-dialog__move-list"
      >
        {filters.visibleMoves.map((move) => (
          <li key={move.id}>
            <button
              className="flex w-full items-center justify-between gap-2 rounded-lg border p-2 text-left transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              type="button"
              data-test={`pokemon-swap-move-dialog__move-${move.id}-button`}
              onClick={() => onPick(move.id)}
            >
              <span className="flex min-w-0 flex-col gap-0.5">
                <MoveNameLabel
                  className="text-sm font-medium"
                  name={move.name}
                  isZMove={move.isZMove}
                  isDynamaxMove={move.isDynamaxMove}
                />
                <PokemonMoveMeta move={move} />
              </span>
              {move.slot !== null && (
                <Badge variant="secondary">In slot {move.slot}</Badge>
              )}
            </button>
          </li>
        ))}
      </ul>
      <DialogFooter>
        <DialogClose asChild>
          <Button
            type="button"
            variant="ghost"
          >
            Cancel
          </Button>
        </DialogClose>
      </DialogFooter>
    </>
  );
}
